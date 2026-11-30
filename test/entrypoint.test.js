import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EventEmitter } from 'node:events'
import * as entrypoint from '../src/index.js'
import APSInstance, { UpgradeScripts } from '../src/index.js'

globalThis.COMPANION_LOGGER = () => {}

test('the entrypoint exports the instance class as default', () => {
	assert.equal(typeof APSInstance, 'function')
	assert.equal(APSInstance.name, 'APSInstance')
})

test('the entrypoint exports the upgrade scripts Companion reads', () => {
	assert.deepEqual(UpgradeScripts, [])
})

test('the entrypoint exposes nothing else', () => {
	assert.deepEqual(Object.keys(entrypoint).sort(), ['UpgradeScripts', 'default'])
})

// The other suites replace the definition setters on the instance. Here the base class's own setters run,
// so a shape it rejects (such as an array of variables) fails the test.
async function register(platform) {
	const registered = {}
	const instance = new APSInstance({
		_isInstanceContext: true,
		id: 'test',
		label: 'aps',
		setActionDefinitions: (definitions) => (registered.actions = definitions),
		setFeedbackDefinitions: (definitions) => (registered.feedbacks = definitions),
		setPresetDefinitions: (structure, presets) => Object.assign(registered, { structure, presets }),
		setVariableDefinitions: (definitions) => (registered.variables = definitions),
		setVariableValues() {},
		getVariableValue() {},
		updateStatus() {},
		checkFeedbacks() {},
	})
	instance.createSocket = () =>
		Object.assign(new EventEmitter(), { isConnected: false, send: () => true, destroy() {} })
	await instance.configUpdated({ host: '127.0.0.1', port: 31601 })
	instance.socket.emit('connect')
	if (platform) {
		const body = Buffer.from(JSON.stringify({ action: 'aps_info', data: { platform } }))
		const header = Buffer.alloc(4)
		header.writeUInt32BE(body.length)
		instance.socket.emit('data', Buffer.concat([header, body]))
	}
	await instance.destroy()
	return registered
}

test('variables are registered as an object keyed by variable ID', async () => {
	const { variables } = await register()
	assert.equal(Array.isArray(variables), false)
	assert.deepEqual(variables.Presentation_current, { name: 'Presentation: Current' })
	for (const [id, definition] of Object.entries(variables)) {
		assert.match(id, /^[a-zA-Z0-9-_.!]+$/)
		assert.deepEqual(Object.keys(definition), ['name'], id)
	}
})

test('every preset is a simple preset listed in exactly one section', async () => {
	for (const platform of [null, 'macos', 'windows']) {
		const { structure, presets } = await register(platform)
		const listed = structure.flatMap((section) => section.definitions)
		assert.deepEqual([...listed].sort(), Object.keys(presets).sort(), String(platform))
		assert.equal(new Set(listed).size, listed.length)
		for (const [id, preset] of Object.entries(presets)) {
			assert.equal(preset.type, 'simple', id)
			assert.equal('category' in preset, false, id)
		}
	}
})

test('preset sections keep the names and the order Companion showed for module version 2', async () => {
	const names = (structure) => structure.map((section) => section.name)
	const windows = await register('windows')
	assert.deepEqual(names(windows.structure), [
		'Activate application',
		'Media Player Select',
		'Media Player main commands',
		'PowerPoint media control (Windows)',
		'PowerPoint sections',
		'Presentation Select',
		'Presentation Slots',
		'Presentation file control (active presentation)',
		'Presentation open from watched folder',
		'Presentation slide  control',
		'Settings',
		'Still Images',
		'Webpage control',
	])
	for (const section of windows.structure) assert.equal(section.id, section.name)
	// A Mac has no PowerPoint media control, so the section is not offered at all.
	const mac = await register('macos')
	assert.deepEqual(
		names(mac.structure),
		names(windows.structure).filter((name) => name !== 'PowerPoint media control (Windows)'),
	)
})
