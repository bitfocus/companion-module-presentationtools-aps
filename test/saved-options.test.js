import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EventEmitter } from 'node:events'
import APSInstance from '../src/index.js'

globalThis.COMPANION_LOGGER = () => {}

// Companion checks every saved option against its definition before it calls the module, and skips the
// action or feedback when a check fails. These tests pin the definitions that keep saved buttons working.

// Run the real module class on a fake Companion that records definitions and variables.
async function companion() {
	class FakeTCP extends EventEmitter {
		isConnected = true
		send() {
			return true
		}
		destroy() {}
	}
	const instance = new APSInstance({ _isInstanceContext: true, id: 'test', label: 'aps' })
	Object.assign(instance, {
		values: {},
		createSocket: () => new FakeTCP(),
		setActionDefinitions(definitions) {
			this.actionDefinitions = definitions
		},
		setFeedbackDefinitions(definitions) {
			this.feedbackDefinitions = definitions
		},
		setPresetDefinitions() {},
		setVariableDefinitions() {},
		setVariableValues(values) {
			Object.assign(this.values, values)
		},
		getVariableValue(id) {
			return this.values[id]
		},
		log() {},
		updateStatus() {},
		checkFeedbacks() {},
	})
	await instance.configUpdated({ host: '127.0.0.1', port: 31601 })
	instance.socket.emit('connect')
	const send = (action, data) => {
		const body = Buffer.from(JSON.stringify({ action, data }))
		const header = Buffer.alloc(4)
		header.writeUInt32BE(body.length)
		instance.socket.emit('data', Buffer.concat([header, body]))
	}
	const option = (kind, definitionId, optionId) =>
		instance[`${kind}Definitions`][definitionId].options.find((field) => field.id === optionId)
	const listed = (kind, definitionId, optionId, value) =>
		option(kind, definitionId, optionId).choices.some((choice) => choice.id === value)
	return { instance, send, option, listed }
}

const files = (count) => Array.from({ length: count }, (_, i) => `/P/${i + 1} File.pptx`)

test('a field that shows or hides other fields cannot be an expression', async () => {
	const { instance } = await companion()
	for (const [kind, definitions] of [
		['action', instance.actionDefinitions],
		['feedback', instance.feedbackDefinitions],
	]) {
		for (const [id, definition] of Object.entries(definitions)) {
			for (const field of definition.options) {
				for (const [, controller] of (field.isVisibleExpression ?? '').matchAll(/\$\(options:([^)]+)\)/g)) {
					const controlling = definition.options.find((other) => other.id === controller)
					assert.equal(controlling?.disableAutoExpression, true, `${kind} ${id}: ${field.id} depends on ${controller}`)
				}
			}
		}
	}
	// The two actions this guards: buttons made from presets store only the option their type uses.
	const { actionDefinitions } = instance
	assert.equal(actionDefinitions.Clear.options.find((field) => field.id === 'Key').disableAutoExpression, true)
	assert.equal(
		actionDefinitions.CapturePresentation.options.find((field) => field.id === 'destination').disableAutoExpression,
		true,
	)
})

test('the slide number is refused when empty, as the required flag did', async () => {
	const { option } = await companion()
	const slideNumber = option('action', 'GoToSlide', 'SlideNumber')
	assert.equal(slideNumber.minLength, 1)
	assert.equal('required' in slideNumber, false)
})

test('a saved file number stays usable after the watched folder shrinks below it', async () => {
	const { instance, send, option, listed } = await companion()
	const fields = [
		['feedback', 'presentation_file_selected', 'Key'],
		['feedback', 'presentation_file_exist', 'Key'],
		['feedback', 'presentation_file_displayed', 'Key'],
		['feedback', 'presentation_file_preparing', 'Key'],
		['action', 'open_presentation_from_watched_presentation_folder', 'FileNumber'],
		['action', 'Change_selected_presentation_in_watched_presentation_folder', 'File'],
	]
	send('watched_presentation_folder', { name: 'Show', number: 1, files_list: files(41) })
	for (const field of fields) assert.equal(listed(...field, 'File41'), true, field[1])

	// Select file 41 with the module's own action, then let APS report five files that still include it.
	await instance.actionDefinitions.Change_selected_presentation_in_watched_presentation_folder.callback({
		actionId: 'Change_selected_presentation_in_watched_presentation_folder',
		options: { File: 'File41' },
	})
	const selected = files(41)[40]
	send('watched_presentation_folder', { name: 'Show', number: 1, files_list: [...files(4), selected] })

	for (const field of fields) {
		assert.equal(listed(...field, 'File41'), false, field[1])
		assert.equal(option(...field).allowInvalidValues, true, field[1])
	}
	// The module keeps the selection, so the feedback is still true for the value that is no longer listed.
	assert.equal(instance.values.watched_presentation_folder_selected_presentation_number, 41)
	assert.equal(instance.feedbackDefinitions.presentation_file_selected.callback({ options: { Key: 'File41' } }), true)
})

test('a saved Keynote choice stays usable when APS reports Windows', async () => {
	const { instance, send, option, listed } = await companion()
	const fields = [
		['feedback', 'active_app', 'Application', 'Keynote'],
		['action', 'GoToSlide', 'App', 'Keynote_Go'],
		['action', 'SlideNext', 'Key', 'Keynote_Next'],
		['action', 'SlidePrevious', 'Key', 'Keynote_Previous'],
	]
	send('aps_info', { platform: 'macos' })
	for (const field of fields) assert.equal(listed(...field), true, field[1])
	send('aps_info', { platform: 'windows' })
	send('active_application', { application: 'Keynote' })
	for (const [kind, id, optionId, value] of fields) {
		assert.equal(listed(kind, id, optionId, value), false, id)
		assert.equal(option(kind, id, optionId).allowInvalidValues, true, id)
	}
	assert.equal(instance.feedbackDefinitions.active_app.callback({ options: { Application: 'Keynote' } }), true)
})

test('a saved presenter display and PDF program stay usable after APS stops reporting them', async () => {
	const { send, option, listed } = await companion()
	send('aps_info', { platform: 'macos' })
	send('settings', {
		main_presenter_screen: { selection: 'automatic', available_displays: [{ display_id: 777, display_name: 'Stage' }] },
		installed_presentation_apps: ['skim', 'adobe_acrobat'],
	})
	assert.equal(listed('action', 'Settings_main_presenter_screen', 'PresenterScreen', 'specific:777'), true)
	assert.equal(listed('action', 'Settings_pdf_controlled_program', 'Value', 'skim'), true)
	send('settings', {
		main_presenter_screen: { selection: 'automatic', available_displays: [] },
		installed_presentation_apps: ['adobe_acrobat'],
	})
	assert.equal(listed('action', 'Settings_main_presenter_screen', 'PresenterScreen', 'specific:777'), false)
	assert.equal(listed('action', 'Settings_pdf_controlled_program', 'Value', 'skim'), false)
	assert.equal(option('action', 'Settings_main_presenter_screen', 'PresenterScreen').allowInvalidValues, true)
	assert.equal(option('action', 'Settings_pdf_controlled_program', 'Value').allowInvalidValues, true)
})

test('tab, media file and section lists that follow APS keep saved values usable', async () => {
	const { option } = await companion()
	for (const field of [
		['action', 'Powerpoint_Section_Go', 'Section'],
		['feedback', 'active_tab', 'Tab'],
		['feedback', 'media_file_selected', 'Key'],
	]) {
		assert.equal(option(...field).allowInvalidValues, true, field[1])
	}
})
