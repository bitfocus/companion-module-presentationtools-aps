import { combineRgb } from '@companion-module/base'
import * as choices from './choices.js'
import * as utils from './utils.js'
import * as states from './states.js'

const BOOLEAN_SETTING_FEEDBACK_DEFINITIONS = [
	{ id: 'settings_seamless_switching', name: 'Seamless switching' },
	{ id: 'settings_run_at_system_startup_enabled', name: 'Run at system startup' },
	{ id: 'settings_toggle_images_on_off_with_one_button', name: 'Toggle images on/off with one button' },
	{ id: 'settings_powerpoint_hide_presenter', name: 'PowerPoint hide presenter', platformLabel: ' (mac)' },
	{ id: 'settings_google_slides_use_presenter_view', name: 'Google Slides use presenter view' },
	{ id: 'settings_automatically_check_for_updates', name: 'Automatically check for updates' },
]

export const booleanSettingFeedbackIds = BOOLEAN_SETTING_FEEDBACK_DEFINITIONS.map((definition) => definition.id)

function getBooleanSettingFeedback(instance, name, variableId, platformLabel = '') {
	return {
		type: 'boolean',
		name: `Settings: ${name} is on${platformLabel}`,
		description: `When ${name} is on, change the style${platformLabel}`,
		options: [],
		defaultStyle: {
			color: combineRgb(255, 255, 255),
			bgcolor: combineRgb(0, 90, 0),
		},
		callback: function (_feedback) {
			return instance.getVariableValue(variableId) === true
		},
	}
}

function getPowerPointMediaFeedbacks(self) {
	return {
		PowerPoint_media_state: {
			type: 'boolean',
			name: 'PowerPoint media state (Windows)',
			description: 'If PowerPoint media matches the selected state, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'State',
					id: 'State',
					default: 'playing',
					tooltip: 'PowerPoint media state',
					choices: [
						{ id: 'playing', label: 'Playing' },
						{ id: 'paused', label: 'Paused' },
						{ id: 'stopped', label: 'Stopped' },
						{ id: 'ready', label: 'Ready' },
					],
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				return self.generalState.PowerPoint_media_state == feedback.options.State
			},
		},
	}
}

// Dropdowns whose list changes are marked allowInvalidValues; see the note above getActions in actions.js.
export function getFeedbacks(instance) {
	var self = instance
	return {
		...Object.fromEntries(
			BOOLEAN_SETTING_FEEDBACK_DEFINITIONS.map((definition) => [
				definition.id,
				getBooleanSettingFeedback(self, definition.name, definition.id, definition.platformLabel),
			]),
		),
		loaded: {
			type: 'boolean',
			name: 'Still Image exists',
			description: 'If there is a still image available, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Source',
					id: 'Key',
					default: 'Display1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForDisplay()),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(0, 90, 0),
			},
			callback: function (feedback) {
				let key = feedback.options.Key
				if (key == 'selected') {
					key = 'Display' + self.getVariableValue('image_slot_selected_number')
					self.log('debug', key)
				}

				return self.displayStates[key].loaded
			},
		},
		displayed: {
			type: 'boolean',
			name: 'Still image display',
			description: 'When the still image is displayed, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Source',
					id: 'Key',
					default: 'Display1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForDisplay()),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				let key = feedback.options.Key
				if (key == 'selected') {
					key = 'Display' + self.getVariableValue('image_slot_selected_number')
				}
				return self.displayStates[key].displayed
			},
		},
		captured: {
			type: 'boolean',
			name: 'Still image capture',
			description: 'When taking a screenshot and storing an image, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Source',
					id: 'Key',
					default: 'Capture1',
					choices: choices.getChoicesForCapture(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 255, 0),
			},
			callback: function (feedback) {
				return self.captureStates[feedback.options.Key]
			},
		},
		slot_captured: {
			type: 'boolean',
			name: 'Presentation capture',
			description: 'When capturing current presentation to a slot, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Source',
					id: 'Key',
					default: 'Slot1',
					choices: choices.getChoicesForSlot(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 255, 0),
			},
			callback: function (feedback) {
				return self.slotCaptureStates[feedback.options.Key]
			},
		},
		presentation_folder_captured: {
			type: 'boolean',
			name: 'Presentation folder capture',
			description: "When capturing current presentation's folder, change the style",
			options: [
				{
					type: 'dropdown',
					label: 'Source',
					id: 'Key',
					default: 'Folder1',
					choices: choices.getChoicesForPresentationFolder(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 255, 0),
			},
			callback: function (feedback) {
				return self.folderCaptureStates[feedback.options.Key]
			},
		},
		slot_displayed: {
			type: 'boolean',
			name: 'Presentation slot is displayed',
			description: 'If the presentation from the slot is displayed, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Key',
					default: 'Slot1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForSlot()),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				let key = feedback.options.Key
				if (key == 'selected') {
					key = 'Slot' + self.getVariableValue('presentation_slot_selected_number')
				}
				return self.slotStates[key].opened
			},
		},
		slot_preparing: {
			type: 'boolean',
			name: 'Presentation slot is preparing',
			description:
				'While APS prepares the presentation from the slot and it is not yet visible on the output, change the style (APS 4.3 Mac, 4.4.0.1 Windows)',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Key',
					default: 'Slot1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForSlot()),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(230, 120, 0),
			},
			callback: function (feedback) {
				const slot = states.getPreparingSlot(self.preparationState)
				if (slot === null) return false
				let number = utils.extcractNumber(feedback.options.Key)
				if (feedback.options.Key == 'selected') {
					number = self.getVariableValue('presentation_slot_selected_number')
				}
				return Number(number) === slot
			},
		},
		presentation_slot_selected: {
			type: 'boolean',
			name: 'Presentation slot is selected',
			description: 'If the presentation slot is selected, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Slot',
					default: 'Slot1',
					choices: choices.getChoicesForSlot(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(0, 0, 255),
			},
			callback: function (feedback) {
				return self.getVariableValue('presentation_slot_selected_number') == utils.extcractNumber(feedback.options.Slot)
			},
		},
		media_slot_selected: {
			type: 'boolean',
			name: 'Media slot is selected',
			description: 'If the media slot is selected, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Slot',
					default: 'Media1',
					choices: choices.getChoicesForMedia(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(0, 0, 255),
			},
			callback: function (feedback) {
				return self.getVariableValue('media_slot_selected_number') == utils.extcractNumber(feedback.options.Slot)
			},
		},
		image_slot_selected: {
			type: 'boolean',
			name: 'Still Image slot is selected',
			description: 'If the image slot is selected, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Slot',
					default: 'Image1',
					choices: choices.getChoicesForImage(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(0, 0, 255),
			},
			callback: function (feedback) {
				return self.getVariableValue('image_slot_selected_number') == utils.extcractNumber(feedback.options.Slot)
			},
		},
		presentation_file_displayed: {
			type: 'boolean',
			name: 'Presentation folder file is displayed',
			description: 'If the presentation from the folder file is displayed, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'File',
					id: 'Key',
					default: 'File1',
					allowInvalidValues: true,
					choices: choices
						.getItemForSelectedOption()
						.concat(choices.getChoicesForPresentationFolderFiles(self.watchedPresentationFolderState.filesList)),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				let key = feedback.options.Key
				if (key == 'selected') {
					key = 'File' + self.getVariableValue('watched_presentation_folder_selected_presentation_number')
				}
				return self.watchedPresentationFolderState.filesState[key]?.opened
			},
		},
		presentation_file_preparing: {
			type: 'boolean',
			name: 'Presentation folder file is preparing',
			description:
				'While APS prepares the presentation from the watched folder file and it is not yet visible on the output, change the style (APS 4.3 Mac, 4.4.0.1 Windows)',
			options: [
				{
					type: 'dropdown',
					label: 'File',
					id: 'Key',
					default: 'File1',
					allowInvalidValues: true,
					choices: choices
						.getItemForSelectedOption()
						.concat(choices.getChoicesForPresentationFolderFiles(self.watchedPresentationFolderState.filesList)),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(230, 120, 0),
			},
			callback: function (feedback) {
				let key = feedback.options.Key
				if (key == 'selected') {
					key = 'File' + self.getVariableValue('watched_presentation_folder_selected_presentation_number')
				}
				return (
					states.getPreparingPresentationFileKey(self.watchedPresentationFolderState, self.preparationState) === key
				)
			},
		},
		presentation_preparing: {
			type: 'boolean',
			name: 'Presentation is preparing',
			description:
				'While APS prepares a presentation or Google Slides that is not yet visible on the output, change the style (APS 4.3 Mac, 4.4.0.1 Windows)',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(230, 120, 0),
			},
			callback: function (feedback) {
				return states.isAnyPresentationPreparing(self.preparationState)
			},
		},
		presentation_displayed: {
			type: 'boolean',
			name: 'Presentation is displayed',
			description: 'If any presentation is displayed, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (_feedback) {
				return self.generalState.isAnyPresentationDisplayed
			},
		},
		presentation_displayed_in_edit_mode: {
			type: 'boolean',
			name: 'Presentation is in edit mode',
			description: 'If any presentation is in edit mode, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (_feedback) {
				return self.generalState.isAnyPresentationDisplayedInEditMode
			},
		},
		slot_exist: {
			type: 'boolean',
			name: 'Presentation slot exists',
			description: 'If there is a presentation on the slot, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Key',
					default: 'Slot1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForSlot()),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				let key = feedback.options.Key
				if (key == 'selected') {
					key = 'Slot' + self.getVariableValue('presentation_slot_selected_number')
				}
				return self.slotStates[key].exists
			},
		},
		presentation_folder_exist: {
			type: 'boolean',
			name: 'Presentation folder exists',
			description: 'If there is a folder on the slot, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Folder',
					id: 'Key',
					default: 'Folder1',
					choices: choices.getChoicesForPresentationFolder(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				return self.presentationFolderStates[feedback.options.Key].exists
			},
		},
		presentation_folder_watched: {
			type: 'boolean',
			name: 'Presentation folder is watched',
			description: 'If folder is watched, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Folder',
					id: 'Key',
					default: 'Folder1',
					choices: choices.getChoicesForPresentationFolder(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				return self.watchedPresentationFolderState.number == parseInt(utils.extcractNumber(feedback.options.Key))
			},
		},
		presentation_file_exist: {
			type: 'boolean',
			name: 'Presentation folder file exists',
			description: 'If there is a presentation on the folder file, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'File',
					id: 'Key',
					default: 'File1',
					allowInvalidValues: true,
					choices: choices.getChoicesForPresentationFolderFiles(self.watchedPresentationFolderState.filesList),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				return self.watchedPresentationFolderState.filesState[feedback.options.Key]?.exists
			},
		},
		presentation_file_selected: {
			type: 'boolean',
			name: 'Presentation folder file is selected',
			description: 'If the presentation from the folder file is selected, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'File',
					id: 'Key',
					default: 'File1',
					allowInvalidValues: true,
					choices: choices.getChoicesForPresentationFolderFiles(self.watchedPresentationFolderState.filesList),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				return (
					self.getVariableValue('watched_presentation_folder_selected_presentation_number') ==
					utils.extcractNumber(feedback.options.Key)
				)
			},
		},

		media_folder_exist: {
			type: 'boolean',
			name: 'Media folder exists',
			description: 'If there is a folder on the slot, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Folder',
					id: 'Key',
					default: 'Folder1',
					choices: choices.getChoicesForMediaFolder(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				return self.mediaFolderStates[feedback.options.Key].exists
			},
		},
		media_folder_watched: {
			type: 'boolean',
			name: 'Media folder is watched',
			description: 'If folder is watched, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Folder',
					id: 'Key',
					default: 'Folder1',
					choices: choices.getChoicesForMediaFolder(),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				return self.watchedMediaFolderState.number == parseInt(utils.extcractNumber(feedback.options.Key))
			},
		},
		media_file_selected: {
			type: 'boolean',
			name: 'Media folder file is selected',
			description: 'If the media from the folder file is selected, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'File',
					id: 'Key',
					default: 'File1',
					allowInvalidValues: true,
					choices: choices.getChoicesForMediaFolderFiles(self.watchedMediaFolderState.filesList),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				return (
					self.getVariableValue('watched_media_folder_selected_media_number') ==
					utils.extcractNumber(feedback.options.Key)
				)
			},
		},

		Media_playing: {
			type: 'boolean',
			name: 'Media Player slot is playing',
			description: 'If the media from the slot is playing, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Media Slot',
					id: 'Key',
					default: 'Load_MediaPlayer#1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForMediaPlayer()),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				let key = feedback.options.Key
				if (key == 'selected') {
					key = 'Load_MediaPlayer#' + self.getVariableValue('media_slot_selected_number')
				}
				return self.mediaPlayerState.slots[key].playing
			},
		},

		Media_loaded: {
			type: 'boolean',
			name: 'Media Player slot is loaded',
			description: 'If the media from the slot is loaded, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Media Slot',
					id: 'Key',
					default: 'Load_MediaPlayer#1',
					choices: [{ id: `any_media_loaded`, label: `Any media loaded` }]
						.concat(choices.getItemForSelectedOption())
						.concat(choices.getChoicesForMediaPlayer()),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				let key = feedback.options.Key
				if (key == 'selected') {
					key = 'Load_MediaPlayer#' + self.getVariableValue('media_slot_selected_number')
				}
				return self.mediaPlayerState.slots[key].loaded
			},
		},

		Media_playback_state_playing: {
			type: 'boolean',
			name: 'Media Player is playing',
			description: 'If the media in playing-state, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (_feedback) {
				return self.mediaPlayerState.playing
			},
		},

		Media_playback_state_paused: {
			type: 'boolean',
			name: 'Media Player is paused',
			description: 'If the media-in pause-state, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (_feedback) {
				return self.mediaPlayerState.paused
			},
		},

		Media_player_loop_on: {
			type: 'boolean',
			name: 'Media Player loop-mode',
			description: 'If the media-player is in loop-mode, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (_feedback) {
				return self.mediaPlayerState.loop_on
			},
		},

		Media_player_fade_on: {
			type: 'boolean',
			name: 'Media Player fade-mode',
			description: 'If the media-player is in fade-mode, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (_feedback) {
				return self.mediaPlayerState.fade_on
			},
		},

		Media_player_hold_at_end_on: {
			type: 'boolean',
			name: 'Media Player hold at end',
			description: 'If Hold at end is on, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (_feedback) {
				return self.mediaPlayerState.hold_at_end_on
			},
		},

		active_tab: {
			type: 'boolean',
			name: 'WebPage tab is active',
			description: 'If tab is active, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Tab',
					id: 'Tab',
					default: 'Tab1',
					allowInvalidValues: true,
					choices: choices.getChoicesForTabs(self.browserState.tabsList),
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				return (
					self.browserState.tabsList.findIndex((item) => item.id === self.browserState.activeTabId) + 1 ==
					parseInt(utils.extcractNumber(feedback.options.Tab))
				)
			},
		},

		seamless_open_webpage_in_progress: {
			type: 'boolean',
			name: 'WebPage seamless open webpage is in progress',
			description: 'If seamless open webpage is in progress, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(200, 180, 0),
			},
			callback: function (feedback) {
				return self.browserState.seamlessOpenWebpageInProgress
			},
		},

		seamless_fs_in_progress: {
			type: 'boolean',
			name: 'WebPage seamless fullscreen is in progress',
			description: 'If seamless fullscreen is in progress, change the style',
			options: [],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(200, 180, 0),
			},
			callback: function (feedback) {
				return self.browserState.seamlessFullScreenInProgress
			},
		},

		active_app: {
			type: 'boolean',
			name: 'Application window is active',
			description: 'If the application is active, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Application',
					id: 'Application',
					default: 'PowerPoint',
					tooltip: 'Application',
					allowInvalidValues: true,
					choices: [
						{ id: 'PowerPoint', label: 'PowerPoint' },
						...(utils.supportsKeynote(self.apsPlatform) ? [{ id: 'Keynote', label: 'Keynote (Mac)' }] : []),
						{ id: 'PDF', label: 'PDF' },
						{ id: 'Webpage', label: 'Webpage' },
					],
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				return self.generalState.activeApp == feedback.options.Application
			},
		},

		PowerPoint_section_exists: {
			type: 'boolean',
			name: 'PowerPoint section exists',
			description: 'If the active PowerPoint presentation has the selected section number, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Section',
					id: 'Section',
					default: '1',
					choices: choices.getChoicesForPowerPointSections(),
					allowCustom: true,
					regex: '^[1-9]\\d*$',
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(204, 204, 0),
			},
			callback: function (feedback) {
				const sectionNumber = Number(feedback.options.Section)
				return (
					self.powerPointSectionsState.available === true &&
					Number.isInteger(sectionNumber) &&
					sectionNumber > 0 &&
					self.powerPointSectionsState.sections.length >= sectionNumber
				)
			},
		},

		PowerPoint_section_is_current: {
			type: 'boolean',
			name: 'PowerPoint section is displayed',
			description: 'If the current slide is within the selected PowerPoint section, change the style',
			options: [
				{
					type: 'dropdown',
					label: 'Section',
					id: 'Section',
					default: '1',
					choices: choices.getChoicesForPowerPointSections(),
					allowCustom: true,
					regex: '^[1-9]\\d*$',
				},
			],
			defaultStyle: {
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
			callback: function (feedback) {
				const sectionNumber = Number(feedback.options.Section)
				return (
					self.powerPointSectionsState.available === true &&
					Number.isInteger(sectionNumber) &&
					sectionNumber > 0 &&
					self.powerPointSectionsState.currentSectionIndex === sectionNumber
				)
			},
		},

		...(utils.supportsPowerPointMediaControl(self.apsPlatform) ? getPowerPointMediaFeedbacks(self) : {}),
	}
}
