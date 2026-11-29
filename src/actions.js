import * as choices from './choices.js'
import { numberOfPresentationSlots, numberOfMediaPlayerSlots, numberOfImagesSlots } from './constants.js'
import * as utils from './utils.js'
function getSlideNumber(txtLabel) {
	return {
		type: 'textinput',
		label: txtLabel,
		id: 'SlideNumber',
		default: 1,
		minLength: 1,
		useVariables: true,
	}
}

const BOOLEAN_SETTING_OPERATION_CHOICES = [
	{ id: 'toggle', label: 'Toggle' },
	{ id: 'enable', label: 'Enable' },
	{ id: 'disable', label: 'Disable' },
]

function getBooleanSettingAction(name, callback) {
	return {
		name,
		options: [
			{
				type: 'dropdown',
				label: 'Operation',
				id: 'Operation',
				default: 'toggle',
				choices: BOOLEAN_SETTING_OPERATION_CHOICES,
			},
		],
		callback,
	}
}

function getPresenterScreenChoices(instance) {
	const availableDisplays = instance.settingsState?.availableDisplays ?? []
	return [{ id: 'automatic', label: 'Automatic' }].concat(
		availableDisplays.map((display) => ({
			id: `specific:${display.display_id}`,
			label: `${display.display_name} (${display.display_id})`,
		})),
	)
}

function sendMessage(socket, message) {
	// Convert the message to a Buffer
	const messageBuffer = Buffer.from(message, 'utf-8')
	const messageLength = messageBuffer.length

	// Create a Buffer for the message length (4 bytes, big-endian)
	const lengthBuffer = Buffer.alloc(4)
	lengthBuffer.writeUInt32BE(messageLength)

	// Concatenate the buffers: prefix + length + message
	const fullMessage = Buffer.concat([lengthBuffer, messageBuffer])

	// Send the full message to the server
	socket.send(fullMessage)
}

export { sendMessage as send }

const PDF_CONTROLLED_PROGRAM_CHOICES = {
	macos: [
		{ id: 'skim', label: 'Skim' },
		{ id: 'adobe_acrobat', label: 'Adobe Acrobat' },
	],
	windows: [
		{ id: 'adobe_acrobat', label: 'Adobe Acrobat' },
		{ id: 'adobe_reader', label: 'Adobe Reader' },
		{ id: 'okular', label: 'Okular' },
		{ id: 'speedf', label: 'Speedf' },
	],
}

// Until APS reports its platform, offer every program and label the platform-specific ones.
// Once APS reports its installed apps, offer only those, unless none of them is a PDF program.
function getPdfControlledProgramChoices(platform, installedApps) {
	const choices = PDF_CONTROLLED_PROGRAM_CHOICES[platform] ?? [
		{ id: 'adobe_acrobat', label: 'Adobe Acrobat' },
		{ id: 'skim', label: 'Skim (Mac)' },
		{ id: 'adobe_reader', label: 'Adobe Reader (Windows)' },
		{ id: 'okular', label: 'Okular (Windows)' },
		{ id: 'speedf', label: 'Speedf (Windows)' },
	]
	const installed = Array.isArray(installedApps) ? choices.filter((choice) => installedApps.includes(choice.id)) : []
	return installed.length > 0 ? installed : choices
}

function getPowerPointMediaActions(action_callback) {
	return {
		Presentation_Media_Control: {
			name: 'Presentation: PowerPoint Media Control (Windows)',
			options: [
				{
					type: 'dropdown',
					label: 'Action',
					id: 'action',
					default: 'play',
					choices: [
						{ id: 'play', label: 'Play' },
						{ id: 'pause', label: 'Pause' },
						{ id: 'stop', label: 'Stop' },
						{ id: 'toggle', label: 'Toggle (Play/Pause)' },
					],
				},
			],
			callback: action_callback,
		},

		Presentation_Media_Seek: {
			name: 'Presentation: PowerPoint Media Seek (Windows)',
			options: [
				{
					type: 'dropdown',
					label: 'Direction',
					id: 'direction',
					default: 'forward',
					choices: [
						{ id: 'forward', label: 'Forward' },
						{ id: 'backward', label: 'Backward' },
					],
				},
				{
					type: 'number',
					label: 'Milliseconds',
					id: 'Milliseconds',
					default: 1000,
					min: 1,
					step: 100,
					range: false,
				},
			],
			callback: action_callback,
		},
	}
}

// Companion skips an action or feedback when a dropdown holds a value that is not in its list. Lists that
// follow the APS platform or what APS currently reports are marked allowInvalidValues, so a saved value that
// is not listed at the moment is still passed on, as it was before module version 3.
export function getActions(instance) {
	async function action_callback(action) {
		let cmd = ''
		const handler = instance.apiVersionMapping[instance.toBeUsedAPIversion].commandHandler
		const data = await handler(action, instance)

		if (instance.socket == undefined || !instance.socket.isConnected) return

		if (!data.command) return

		cmd = JSON.stringify(data)
		sendMessage(instance.socket, cmd)

		instance.log('debug', `sending ${cmd}`)
	}

	const pdfControlledProgramChoices = getPdfControlledProgramChoices(
		instance.apsPlatform,
		instance.settingsState?.installedPresentationApps,
	)

	return {
		Navigation_NextFS: {
			name: 'Presentation: Open next in folder',
			options: [
				getSlideNumber('Go to slide'),
				{
					type: 'checkbox',
					label: 'Run presentation in fullscreen',
					id: 'Fullscreen',
					default: true,
				},
			],
			callback: action_callback,
		},
		Navigation_PrevFS: {
			name: 'Presentation: Open previous in folder',
			options: [
				getSlideNumber('Go to slide'),
				{
					type: 'checkbox',
					label: 'Run presentation in fullscreen',
					id: 'Fullscreen',
					default: true,
				},
			],
			callback: action_callback,
		},
		// 'Navigation_NextNoFS': { label: 'Next without putting to fullscreen' },
		Navigation_CurrentFS: {
			name: 'Presentation: Put current in fullscreen',
			options: [],
			callback: action_callback,
		},
		Navigation_CloseOthers: {
			name: 'Presentation: Close all except current',
			options: [],
			callback: action_callback,
		},

		PresentationExit: {
			name: 'Presentation: Exit',
			options: [
				{
					id: 'Key',
					type: 'textinput',
					default: 'Key_Esc',
					isVisibleExpression: 'false',
					useVariables: true,
				},
			],
			callback: action_callback,
		},

		SlideNext: {
			name: 'Slide: Next',
			options: [
				{
					type: 'dropdown',
					label: 'Application',
					id: 'Key',
					default: 'Key_Right',
					tooltip: 'Application',
					allowInvalidValues: true,
					choices: [
						{ id: 'Key_Right', label: 'All' },
						{ id: 'Powerpoint_Next', label: 'Powerpoint' },
						{ id: 'Acrobat_Next', label: 'Acrobat' },
						...(utils.supportsKeynote(instance.apsPlatform) ? [{ id: 'Keynote_Next', label: 'Keynote (Mac)' }] : []),
					],
				},
			],
			callback: action_callback,
		},

		SlidePrevious: {
			name: 'Slide: Previous',
			options: [
				{
					type: 'dropdown',
					label: 'Application',
					id: 'Key',
					default: 'Key_Left',
					tooltip: 'Application',
					allowInvalidValues: true,
					choices: [
						{ id: 'Key_Left', label: 'All' },
						{ id: 'Powerpoint_Previous', label: 'Powerpoint' },
						{ id: 'Acrobat_Previous', label: 'Acrobat' },
						...(utils.supportsKeynote(instance.apsPlatform)
							? [{ id: 'Keynote_Previous', label: 'Keynote (Mac)' }]
							: []),
					],
				},
			],
			callback: action_callback,
		},

		Capture_Image: {
			name: 'Still Image: Capture',
			options: [
				{
					type: 'dropdown',
					label: 'Destination',
					id: 'Key',
					default: 'Capture1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForCapture()),
				},
			],
			callback: action_callback,
		},

		Display_Image: {
			name: 'Still Image: Display',
			options: [
				{
					type: 'dropdown',
					label: 'Source',
					id: 'Key',
					default: 'Display1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForDisplay()),
				},
			],
			callback: action_callback,
		},

		ExitImages: { name: 'Still Image: Exit', options: [], callback: action_callback },

		SetSelected_PresentationFolder: {
			name: 'Presentation: Set watched folder',
			options: [
				{
					type: 'dropdown',
					label: 'Folder',
					id: 'Key',
					default: 'Folder1',
					choices: [
						{ id: `Previous`, label: `Previous` },
						{ id: `Next`, label: `Next` },
					].concat(choices.getChoicesForPresentationFolder()),
				},
			],
			callback: action_callback,
		},

		Change_selected_presentation_in_watched_presentation_folder: {
			name: 'Presentation: Select from watched folder',
			options: [
				{
					type: 'dropdown',
					label: 'File',
					id: 'File',
					default: '1',
					tooltip: 'File',
					allowInvalidValues: true,
					choices: choices
						.getDeltaValues()
						.concat(choices.getChoicesForPresentationFolderFiles(instance.watchedPresentationFolderState.filesList)),
				},
			],
			callback: action_callback,
		},
		open_presentation_from_watched_presentation_folder: {
			name: 'Presentation: Open from watched presentation folder',
			options: [
				{
					type: 'dropdown',
					label: 'File name',
					id: 'FileNumber',
					default: 'File1',
					tooltip: 'Open the file with the filename (From the watched presentation folder)',
					allowInvalidValues: true,
					choices: choices.getChoicesForPresentationFolderFiles(instance.watchedPresentationFolderState.filesList),
				},
				getSlideNumber('Go to slide'),
				{
					type: 'checkbox',
					label: 'Run presentation in fullscreen',
					id: 'Fullscreen',
					default: true,
				},
			],
			callback: action_callback,
		},

		select_presentation_slot: {
			name: 'Presentation: Select slot',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Slot',
					default: 'Slot1',
					tooltip: 'Slot',
					choices: choices.getNextPrevDeltaValues().concat(choices.getChoicesForSlot()),
				},
			],
			callback: action_callback,
		},

		select_media_slot: {
			name: 'Media: Select slot',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Slot',
					default: 'Media1',
					tooltip: 'Slot',
					choices: choices.getNextPrevDeltaValues().concat(choices.getChoicesForMedia()),
				},
			],
			callback: action_callback,
		},

		select_image_slot: {
			name: 'Still Image: Select slot',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Slot',
					default: 'Image1',
					tooltip: 'Slot',
					choices: choices.getNextPrevDeltaValues().concat(choices.getChoicesForImage()),
				},
			],
			callback: action_callback,
		},

		SetSelected_MediaFolder: {
			name: 'Media Player: Set watched folder',
			options: [
				{
					type: 'dropdown',
					label: 'Folder',
					id: 'Key',
					default: 'Folder1',
					choices: [
						{ id: `Previous`, label: `Previous` },
						{ id: `Next`, label: `Next` },
					].concat(choices.getChoicesForMediaFolder()),
				},
			],
			callback: action_callback,
		},

		Change_selected_media_in_watched_media_folder: {
			name: 'Media Player: Select from watched folder',
			options: [
				{
					type: 'dropdown',
					label: 'File',
					id: 'File',
					default: '1',
					tooltip: 'File',
					allowInvalidValues: true,
					choices: choices
						.getDeltaValues()
						.concat(choices.getChoicesForMediaFolderFiles(instance.watchedMediaFolderState.filesList)),
				},
			],
			callback: action_callback,
		},

		OpenStart_Presentation: {
			name: 'Presentation: Open from file path',
			options: [
				{
					type: 'textinput',
					label: 'File path',
					id: 'Filename',
					default: '',
					tooltip: 'Open the file with the filename (absolute file path)',
					useVariables: true,
				},
				getSlideNumber('Go to slide'),
				{
					type: 'checkbox',
					label: 'Run presentation in fullscreen',
					id: 'Fullscreen',
					default: true,
				},
			],
			callback: action_callback,
		},

		GoToSlide: {
			name: 'Slide: Go to slide',
			options: [
				{
					type: 'dropdown',
					label: 'Application',
					id: 'App',
					default: 'Generic',
					tooltip: 'Application',
					allowInvalidValues: true,
					choices: [
						{ id: 'Generic', label: 'All' },
						{ id: 'Powerpoint_Go', label: 'Powerpoint' },
						{ id: 'Acrobat_Go', label: 'Acrobat' },
						...(utils.supportsKeynote(instance.apsPlatform) ? [{ id: 'Keynote_Go', label: 'Keynote (Mac)' }] : []),
					],
				},
				getSlideNumber('Slide Nr.'),
			],
			callback: action_callback,
		},

		Powerpoint_Section_Go: {
			name: 'Slide: Go to section (PowerPoint)',
			options: [
				{
					type: 'dropdown',
					label: 'Section',
					id: 'Section',
					default: '1',
					allowInvalidValues: true,
					choices: [
						{ id: 'Previous', label: 'Previous' },
						{ id: 'Next', label: 'Next' },
					].concat(choices.getChoicesForPowerPointSections(instance.powerPointSectionsState.sections.length)),
				},
			],
			callback: action_callback,
		},

		OpenStart_Presentation_Slot: {
			name: 'Presentation: Open from slot',
			options: [
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Key',
					default: 'Slot1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForSlot()),
				},
				getSlideNumber('Go to slide'),
				{
					type: 'checkbox',
					label: 'Run presentation in fullscreen',
					id: 'Fullscreen',
					default: true,
				},
			],
			callback: action_callback,
		},

		CapturePresentation: {
			name: 'Presentation: Capture current presentation',
			options: [
				{
					type: 'dropdown',
					label: 'Destination',
					id: 'destination',
					default: 'Slot',
					// The Number dropdowns below are shown by this value. Companion can only hide the other one, and
					// skip checking it, when this field cannot be an expression.
					disableAutoExpression: true,
					choices: [
						{ id: 'Slot', label: 'Slot' },
						{ id: 'Folder', label: 'Folder' },
					],
				},
				{
					type: 'dropdown',
					label: 'Number',
					id: 'Slot',
					default: 'Slot1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForSlot()),
					isVisibleExpression: "$(options:destination) == 'Slot'",
				},
				{
					type: 'dropdown',
					label: 'Number',
					id: 'Folder',
					default: 'Folder1',
					choices: choices.getChoicesForPresentationFolder(),
					isVisibleExpression: "$(options:destination) == 'Folder'",
				},
			],
			callback: action_callback,
		},

		Play_MediaPlayer: {
			name: 'Media Player: Play',
			options: [],
			callback: action_callback,
		},

		Pause_MediaPlayer: {
			name: 'Media Player: Pause',
			options: [],
			callback: action_callback,
		},

		Restart_MediaPlayer: {
			name: 'Media Player: Restart',
			options: [],
			callback: action_callback,
		},

		Stop_MediaPlayer: {
			name: 'Media Player: Stop',
			options: [],
			callback: action_callback,
		},

		Loop_MediaPlayer: {
			name: 'Media Player: Loop mode',
			options: [],
			callback: action_callback,
		},

		Fade_MediaPlayer: {
			name: 'Media Player: Fade mode',
			options: [],
			callback: action_callback,
		},

		HoldAtEnd_MediaPlayer: {
			name: 'Media Player: hold at end',
			options: [],
			callback: action_callback,
		},

		Load_MediaPlayer: {
			name: 'Media Player: Load',
			options: [
				{
					type: 'dropdown',
					label: 'Source',
					id: 'Key',
					default: 'Load_MediaPlayer#1',
					choices: [
						{ id: `Load_MediaPlayer#Previous`, label: `Previous` },
						{ id: `Load_MediaPlayer#Next`, label: `Next` },
					]
						.concat(choices.getItemForSelectedOption())
						.concat(choices.getChoicesForMediaPlayer()),
				},
			],
			callback: action_callback,
		},

		MediaPlayer_Position: {
			name: 'Media Player: Go to position',
			options: [
				{
					type: 'number',
					label: 'Go to position (seconds)',
					id: 'Seconds',
					default: 0,
					min: 0,
					step: 1,
					range: false,
				},
			],
			callback: action_callback,
		},

		MediaPlayer_Forward: {
			name: 'Media Player: Move forward',
			options: [
				{
					type: 'number',
					label: 'Move forward (seconds)',
					id: 'Seconds',
					default: 10,
					min: 1,
					step: 1,
					range: false,
				},
			],
			callback: action_callback,
		},

		MediaPlayer_Rewind: {
			name: 'Media Player: Move back',
			options: [
				{
					type: 'number',
					label: 'Move back (seconds)',
					id: 'Seconds',
					default: 10,
					min: 1,
					step: 1,
					range: false,
				},
			],
			callback: action_callback,
		},
		Clear: {
			name: 'Clear',
			options: [
				{
					type: 'dropdown',
					label: 'Type',
					id: 'Key',
					default: 'StillImages',
					// The Source dropdowns below are shown by this value. Companion can only hide the other four, and
					// skip checking them, when this field cannot be an expression. Buttons made from the presets store
					// one Source only.
					disableAutoExpression: true,
					tooltip: 'Type',
					choices: [
						{ id: 'StillImages', label: 'Still Images' },
						{ id: 'Media', label: 'Media Slot' },
						{ id: 'SlotPresentations', label: 'Presentation Slot' },
						{ id: 'PresentationFolders', label: 'Presentation Folders' },
						{ id: 'MediaFolders', label: 'Media Folders' },
					],
				},
				{
					type: 'dropdown',
					label: 'Source',
					id: 'StillImages',
					tooltip: 'Set <<All>> to clear all slots\nSet <<Selected>> to clear selected slot',
					default: 'All',
					choices: [{ id: `All`, label: `All` }]
						.concat(choices.getItemForSelectedOption())
						.concat(choices.getChoicesForImage()),
					isVisibleExpression: "$(options:Key) == 'StillImages'",
				},
				{
					type: 'dropdown',
					label: 'Source',
					id: 'Media',
					tooltip: 'Set <<All>> to clear all slots\nSet <<Selected>> to clear selected slot',
					default: 'All',
					choices: [{ id: `All`, label: `All` }]
						.concat(choices.getItemForSelectedOption())
						.concat(choices.getChoicesForMedia()),
					isVisibleExpression: "$(options:Key) == 'Media'",
				},
				{
					type: 'dropdown',
					label: 'Source',
					id: 'SlotPresentations',
					tooltip: 'Set <<All>> to clear all slots\nSet <<Selected>> to clear selected slot',
					default: 'All',
					choices: [{ id: `All`, label: `All` }]
						.concat(choices.getItemForSelectedOption())
						.concat(choices.getChoicesForSlot()),
					isVisibleExpression: "$(options:Key) == 'SlotPresentations'",
				},
				{
					type: 'dropdown',
					label: 'Source',
					id: 'PresentationFolders',
					tooltip: 'Set <<All>> to clear all slots',
					default: 'All',
					choices: [{ id: `All`, label: `All` }].concat(choices.getChoicesForPresentationFolder()),
					isVisibleExpression: "$(options:Key) == 'PresentationFolders'",
				},
				{
					type: 'dropdown',
					label: 'Source',
					id: 'MediaFolders',
					tooltip: 'Set <<All>> to clear all slots',
					default: 'All',
					choices: [{ id: `All`, label: `All` }].concat(choices.getChoicesForMediaFolder()),
					isVisibleExpression: "$(options:Key) == 'MediaFolders'",
				},
			],
			callback: action_callback,
		},
		SetPresentationSlotPath: {
			name: 'Presentation: Set file path for slot',
			options: [
				{
					type: 'textinput',
					label: 'File Path',
					id: 'FilePath',
					useVariables: true,
				},
				{
					type: 'dropdown',
					label: 'Slot',
					id: 'Key',
					default: 'Slot1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForSlot()),
				},
			],
			callback: action_callback,
		},
		SetMediaSlotPath: {
			name: 'Media Player: Set file path for slot',
			options: [
				{
					type: 'textinput',
					label: 'File Path',
					id: 'FilePath',
					useVariables: true,
				},
				{
					type: 'dropdown',
					label: 'Media',
					id: 'Key',
					default: 'Media1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForMedia()),
				},
			],
			callback: action_callback,
		},
		SetImageSlotPath: {
			name: 'Still Images: Set file path for slot',
			options: [
				{
					type: 'textinput',
					label: 'File Path',
					id: 'FilePath',
					useVariables: true,
				},
				{
					type: 'dropdown',
					label: 'Image',
					id: 'Key',
					default: 'Image1',
					choices: choices.getItemForSelectedOption().concat(choices.getChoicesForImage()),
				},
			],
			callback: action_callback,
		},

		OpenWebPage: {
			name: 'WebPage: Open',
			options: [
				{
					type: 'textinput',
					label: 'Web address',
					id: 'url',
					useVariables: true,
				},
				{
					type: 'checkbox',
					label: 'Run in fullscreen',
					id: 'fullscreen',
					default: true,
				},
				// {
				// 	type: 'checkbox',
				// 	label: 'New tab',
				// 	id: 'newTab',
				// 	default: true,
				// },
			],
			callback: action_callback,
		},

		CloseWebBrowser: {
			name: 'Webpage: Close window',
			options: [],
			callback: action_callback,
		},

		SwitchTab: {
			name: 'WebPage: Switch tab',
			options: [
				{
					type: 'dropdown',
					label: 'Tab',
					id: 'Tab',
					default: 'Tab1',
					tooltip: 'Tab',
					allowInvalidValues: true,
					choices: choices.getNextPrevDeltaValues().concat(choices.getChoicesForTabs(instance.browserState.tabsList)),
				},
			],
			callback: action_callback,
		},

		DeleteTab: {
			name: 'WebPage: Delete tab',
			options: [
				{
					type: 'dropdown',
					label: 'Tab',
					id: 'Tab',
					default: 'Tab1',
					tooltip: 'Tab',
					allowInvalidValues: true,
					choices: choices.getChoicesForTabs(instance.browserState.tabsList),
				},
			],
			callback: action_callback,
		},

		RefreshCurrentTab: {
			name: 'WebPage: Refresh current tab',
			options: [],
			callback: action_callback,
		},

		CloseBrowserAndClearAllData: {
			name: 'WebPage: Close and clear all data',
			options: [],
			callback: action_callback,
		},

		ActivateApplication: {
			name: 'Activate application',
			options: [
				{
					type: 'dropdown',
					label: 'Application',
					id: 'Application',
					default: 'PowerPoint',
					tooltip: 'Application',
					choices: [
						{ id: 'PowerPoint', label: 'PowerPoint' },
						{ id: 'PDF', label: 'PDF' },
						{ id: 'Webpage', label: 'Webpage' },
					],
				},
			],
			callback: action_callback,
		},

		Settings_main_presenter_screen: {
			name: 'Settings: Main presenter screen',
			options: [
				{
					type: 'dropdown',
					label: 'Presenter screen',
					id: 'PresenterScreen',
					default: 'automatic',
					allowInvalidValues: true,
					choices: getPresenterScreenChoices(instance),
				},
			],
			callback: action_callback,
		},

		Settings_presentation_file_handling: {
			name: 'Settings: Presentation file handling',
			options: [
				{
					type: 'dropdown',
					label: 'File handling',
					id: 'Value',
					default: 'automatic',
					choices: [
						{ id: 'automatic', label: 'Automatic' },
						{ id: 'controlled', label: 'Controlled' },
					],
				},
			],
			callback: action_callback,
		},

		Settings_seamless_switching: getBooleanSettingAction('Settings: Seamless switching', action_callback),
		Settings_toggle_images_on_off_with_one_button: getBooleanSettingAction(
			'Settings: Toggle images on/off with one button',
			action_callback,
		),
		Settings_powerpoint_hide_presenter: getBooleanSettingAction(
			'Settings: PowerPoint hide presenter (mac)',
			action_callback,
		),
		Settings_google_slides_use_presenter_view: getBooleanSettingAction(
			'Settings: Google Slides use presenter view',
			action_callback,
		),

		Settings_pdf_controlled_program: {
			name: 'Settings: PDF controlled program',
			options: [
				{
					type: 'dropdown',
					label: 'PDF application',
					id: 'Value',
					default: pdfControlledProgramChoices.some((choice) => choice.id === 'adobe_acrobat')
						? 'adobe_acrobat'
						: pdfControlledProgramChoices[0].id,
					allowInvalidValues: true,
					choices: pdfControlledProgramChoices,
				},
			],
			callback: action_callback,
		},

		Settings_automatically_check_for_updates: getBooleanSettingAction(
			'Settings: Automatically check for updates',
			action_callback,
		),

		...(utils.supportsPowerPointMediaControl(instance.apsPlatform) ? getPowerPointMediaActions(action_callback) : {}),
	}
}

export async function getCommandV2(action, instance) {
	let data = {
		command: action.actionId,
	}

	let slideNumber = 1
	switch (action.actionId) {
		case 'Navigation_NextFS':
			slideNumber = parseInt(action.options.SlideNumber)
			if (slideNumber === 1 && !action.options.Fullscreen) {
				data.command = 'Navigation_NextNoFS'
			} else {
				data.parameters = {
					slideNr: slideNumber,
					isFullscreen: action.options.Fullscreen,
				}
			}
			break
		case 'Navigation_PrevFS':
			slideNumber = parseInt(action.options.SlideNumber)
			if (slideNumber !== 1 || !action.options.Fullscreen) {
				data.parameters = {
					slideNr: slideNumber,
					isFullscreen: action.options.Fullscreen,
				}
			}
			break
		case 'PresentationExit':
		case 'SlideNext':
		case 'SlidePrevious':
			data.command = action.options.Key
			break
		case 'Capture_Image':
		case 'Display_Image':
			let key = action.options.Key
			let bankNumber = null
			if (action.options.Key == 'selected') {
				bankNumber = instance.getVariableValue('image_slot_selected_number')
			} else {
				bankNumber = utils.extcractNumber(key)
			}
			if (!bankNumber) {
				// Test | Freeze | Black
				data.command = key
			} else {
				data.parameters = {
					bank_number: bankNumber,
				}
			}
			break
		case 'Load_MediaPlayer':
			if (action.options.Key.includes('#Next') || action.options.Key.includes('#Previous')) {
				data.parameters = {
					bank_number: action.options.Key.split('#')[1],
				}
			} else if (action.options.Key == 'selected') {
				data.parameters = {
					bank_number: instance.getVariableValue('media_slot_selected_number'),
				}
			} else {
				data.parameters = {
					bank_number: utils.extcractNumber(action.options.Key),
				}
			}
			break
		case 'SetSelected_PresentationFolder':
			if (action.options.Key == 'Next' || action.options.Key == 'Previous') {
				data.parameters = {
					bank_number: action.options.Key,
				}
			} else {
				data.parameters = {
					bank_number: utils.extcractNumber(action.options.Key),
				}
			}
			break
		case 'open_presentation_from_watched_presentation_folder':
			data.command = 'OpenStart_Presentation'
			data.parameters = {
				file_path:
					instance.watchedPresentationFolderState.filesList[utils.extcractNumber(action.options.FileNumber) - 1],
				slideNr: parseInt(action.options.SlideNumber),
				isFullscreen: action.options.Fullscreen,
			}
			break
		case 'OpenStart_Presentation':
			let path = action.options.Filename

			if (!path) return

			data.parameters = {
				file_path: path,
				slideNr: parseInt(action.options.SlideNumber),
				isFullscreen: action.options.Fullscreen,
			}
			break
		case 'SetSelected_MediaFolder':
			if (action.options.Key == 'Next' || action.options.Key == 'Previous') {
				data.parameters = {
					bank_number: action.options.Key,
				}
			} else {
				data.parameters = {
					bank_number: utils.extcractNumber(action.options.Key),
				}
			}
			break
		case 'OpenStart_Presentation_Slot':
			let slot = action.options.Key
			if (slot == 'selected') {
				slot = instance.getVariableValue('presentation_slot_selected_number')
			}
			data.parameters = {
				slot: utils.extcractNumber(slot),
				isFullscreen: action.options.Fullscreen,
				slideNr: parseInt(action.options.SlideNumber),
			}
			break
		case 'GoToSlide':
			data.command = action.options.App
			data.parameters = { slideNr: parseInt(action.options.SlideNumber) }
			break
		case 'Powerpoint_Section_Go':
			if (action.options.Section === 'Previous' || action.options.Section === 'Next') {
				data.command = `Powerpoint_Section_${action.options.Section}`
			} else {
				data.parameters = {
					section: Number(action.options.Section),
				}
			}
			break
		case 'CapturePresentation':
			if (action.options.destination == 'Slot') {
				let slot = action.options.Slot
				if (slot == 'selected') {
					slot = instance.getVariableValue('presentation_slot_selected_number')
				}
				data.command = 'CapturePresentationSlot'
				data.parameters = {
					bank_number: utils.extcractNumber(slot),
				}
			} else if (action.options.destination == 'Folder') {
				data.command = 'CaptureFolder'
				data.parameters = {
					bank_number: utils.extcractNumber(action.options.Folder),
				}
			}
			break
		case 'MediaPlayer_Position':
		case 'MediaPlayer_Forward':
		case 'MediaPlayer_Rewind':
			data.parameters = {
				video_seconds: action.options.Seconds,
			}
			break
		case 'Change_selected_presentation_in_watched_presentation_folder':
			data.command = ''
			selectPresentationFile(
				instance,
				action.options.File,
				choices.getDeltaValues().some((item) => item.id === action.options.File),
			)
			instance.checkFeedbacks('presentation_file_selected', 'presentation_file_displayed')
			break
		case 'Change_selected_media_in_watched_media_folder':
			data.command = ''
			selectMediaFile(
				instance,
				action.options.File,
				choices.getDeltaValues().some((item) => item.id === action.options.File),
			)
			instance.checkFeedbacks('media_file_selected')
			break
		case 'select_presentation_slot':
			data.command = ''
			selectPresentationSlot(
				instance,
				action.options.Slot,
				choices.getNextPrevDeltaValues().some((item) => item.id === action.options.Slot),
			)
			instance.checkFeedbacks('presentation_slot_selected', 'slot_exist', 'slot_displayed')
			break
		case 'select_media_slot':
			data.command = ''
			selectMediaSlot(
				instance,
				action.options.Slot,
				choices.getNextPrevDeltaValues().some((item) => item.id === action.options.Slot),
			)
			instance.checkFeedbacks('media_slot_selected', 'Media_loaded', 'Media_playing')
			break
		case 'select_image_slot':
			data.command = ''
			selectImageSlot(
				instance,
				action.options.Slot,
				choices.getNextPrevDeltaValues().some((item) => item.id === action.options.Slot),
			)
			instance.checkFeedbacks('image_slot_selected', 'loaded', 'displayed')
			break
		case 'Clear':
			let clear_type_key = action.options.Key
			let clearType = action.options[clear_type_key]
			let source = ''
			if (clearType == 'All') {
				source = 'All'
			} else if (clearType == 'selected') {
				if (clear_type_key == 'SlotPresentations') {
					source = instance.getVariableValue('presentation_slot_selected_number')
				} else if (clear_type_key == 'Media') {
					source = instance.getVariableValue('media_slot_selected_number')
				} else if (clear_type_key == 'StillImages') {
					source = instance.getVariableValue('image_slot_selected_number')
				}
			} else {
				source = utils.extcractNumber(clearType)
			}

			data.parameters = {
				clear_type_key: clear_type_key,
				bank_number: source,
			}
			break
		case 'SetPresentationSlotPath':
			{
				let key = action.options.Key
				if (key == 'selected') {
					key = instance.getVariableValue('presentation_slot_selected_number')
				}
				data.parameters = {
					slot: utils.extcractNumber(key),
					file_path: action.options.FilePath,
				}

				if (!data.parameters.file_path) {
					// Don't send the command
					data.command = ''
				}
			}
			break
		case 'SetMediaSlotPath':
			{
				let key = action.options.Key
				if (key == 'selected') {
					key = instance.getVariableValue('media_slot_selected_number')
				}
				data.parameters = {
					bank_number: utils.extcractNumber(key),
					file_path: action.options.FilePath,
				}

				if (!data.parameters.file_path) {
					// Don't send the command
					data.command = ''
				}
			}
			break
		case 'SetImageSlotPath':
			{
				let key = action.options.Key
				if (key == 'selected') {
					key = instance.getVariableValue('image_slot_selected_number')
				}
				data.parameters = {
					bank_number: utils.extcractNumber(key),
					file_path: action.options.FilePath,
				}

				if (!data.parameters.file_path) {
					// Don't send the command
					data.command = ''
				}
			}
			break
		case 'OpenWebPage':
			{
				data.parameters = {
					url: action.options.url,
					fullscreen: action.options.fullscreen,
					new_tab: true, //action.options.newTab,
				}
			}
			break
		case 'SwitchTab':
			{
				if (action.options.Tab == '-1' || action.options.Tab == '1') {
					let activeTabIndex = instance.browserState.tabsList.findIndex(
						(item) => item.id === instance.browserState.activeTabId,
					)
					let tabIndex = activeTabIndex + parseInt(action.options.Tab)

					if (tabIndex < 0 || tabIndex >= instance.browserState.tabsList.length) {
						data.command = ''
						break
					}

					data.parameters = {
						tabId: instance.browserState.tabsList[tabIndex].id,
					}
				} else {
					data.parameters = {
						tabId: instance.browserState.tabsList[parseInt(utils.extcractNumber(action.options.Tab)) - 1].id,
					}
				}
			}
			break
		case 'DeleteTab':
			{
				data.parameters = {
					tabId: instance.browserState.tabsList[parseInt(utils.extcractNumber(action.options.Tab)) - 1].id,
				}
			}
			break
		case 'ActivateApplication':
			{
				data.parameters = {
					application: action.options.Application,
				}
			}
			break
		case 'Settings_main_presenter_screen':
			{
				data.command = 'SetSetting'
				data.parameters = {
					setting: 'main_presenter_screen',
					value: {
						selection: 'automatic',
					},
				}

				if (action.options.PresenterScreen !== 'automatic') {
					const displayId = Number(action.options.PresenterScreen?.replace('specific:', ''))
					if (!Number.isInteger(displayId)) {
						data.command = ''
						break
					}
					data.parameters.value = {
						selection: 'specific',
						configured_display_id: displayId,
					}
				}
			}
			break
		case 'Settings_presentation_file_handling':
		case 'Settings_pdf_controlled_program':
			data.command = 'SetSetting'
			data.parameters = {
				setting: action.actionId.replace('Settings_', ''),
				value: action.options.Value,
			}
			break
		case 'Settings_seamless_switching':
		case 'Settings_toggle_images_on_off_with_one_button':
		case 'Settings_powerpoint_hide_presenter':
		case 'Settings_google_slides_use_presenter_view':
		case 'Settings_automatically_check_for_updates':
			data.parameters = {
				setting: action.actionId.replace('Settings_', ''),
			}
			if (action.options.Operation === 'toggle') {
				data.command = 'ToggleSetting'
			} else if (action.options.Operation === 'enable' || action.options.Operation === 'disable') {
				data.command = 'SetSetting'
				data.parameters.value = action.options.Operation === 'enable'
			} else {
				data.command = ''
			}
			break
		case 'Presentation_Media_Control':
			{
				data.parameters = {
					action: action.options.action,
				}
			}
			break
		case 'Presentation_Media_Seek':
			{
				data.parameters = {
					direction: action.options.direction,
					milliseconds: action.options.Milliseconds,
				}
			}
			break
		default:
			break
	}
	return data
}

function selectPresentationFile(instance, selectionValue, delta = false) {
	var self = instance
	const values = {}
	let filesList = self.watchedPresentationFolderState.filesList

	if (!filesList || filesList.length == 0) return

	let sIndex = 0
	if (delta) {
		let oldSelectedNumber = self.getVariableValue('watched_presentation_folder_selected_presentation_number')
		if (!oldSelectedNumber) oldSelectedNumber = 1
		let newSelectedNumber = parseInt(oldSelectedNumber) + parseInt(selectionValue)
		sIndex = (((newSelectedNumber - 1) % filesList.length) + filesList.length) % filesList.length
	} else {
		// Extcract number
		let newSelectedNumber = parseInt(utils.extcractNumber(selectionValue))
		if (newSelectedNumber > filesList.length) return
		sIndex = newSelectedNumber - 1
	}
	values['watched_presentation_folder_selected_presentation_number'] = sIndex + 1
	values['watched_presentation_folder_total_files_count'] = filesList.length
	values['watched_presentation_folder_selected_presentation_path'] = filesList[sIndex]
	values['watched_presentation_folder_selected_presentation_name'] = utils.getNameFromPath(filesList[sIndex])
	self.setVariableValues(values)
}

function selectMediaFile(instance, selectionValue, delta = false) {
	// delta means one of -1, +1, ...
	var self = instance
	const values = {}
	let filesList = self.watchedMediaFolderState.filesList

	if (!filesList || filesList.length == 0) return
	let sIndex = 0
	if (delta) {
		let oldSelectedNumber = self.getVariableValue('watched_media_folder_selected_media_number')
		if (!oldSelectedNumber) oldSelectedNumber = 1
		let newSelectedNumber = parseInt(oldSelectedNumber) + parseInt(selectionValue)
		sIndex = (((newSelectedNumber - 1) % filesList.length) + filesList.length) % filesList.length
	} else {
		// Extcract number
		let newSelectedNumber = parseInt(utils.extcractNumber(selectionValue))
		if (newSelectedNumber > filesList.length) return
		sIndex = newSelectedNumber - 1
	}
	values['watched_media_folder_selected_media_number'] = sIndex + 1
	values['watched_media_folder_total_files_count'] = filesList.length
	values['watched_media_folder_selected_media_path'] = filesList[sIndex]
	values['watched_media_folder_selected_media_name'] = utils.getNameFromPath(filesList[sIndex])
	self.setVariableValues(values)
}

function getNewSelectedNumber(input, current, max, delta) {
	let newSelectedNumber = 1
	if (delta) {
		if (!current) current = 1
		newSelectedNumber = ((parseInt(current) - 1 + parseInt(input) + max) % max) + 1
	} else {
		newSelectedNumber = parseInt(utils.extcractNumber(input))
	}
	return newSelectedNumber
}

function selectPresentationSlot(instance, selectionValue, delta = false) {
	let newSelectedNumber = getNewSelectedNumber(
		selectionValue,
		instance.getVariableValue('presentation_slot_selected_number'),
		numberOfPresentationSlots,
		delta,
	)

	instance.setVariableValues({
		presentation_slot_selected_number: newSelectedNumber,
		presentation_slot_selected_filename: instance.getVariableValue(`presentation_slot${newSelectedNumber}`),
	})
}

function selectMediaSlot(instance, selectionValue, delta = false) {
	let newSelectedNumber = getNewSelectedNumber(
		selectionValue,
		instance.getVariableValue('media_slot_selected_number'),
		numberOfMediaPlayerSlots,
		delta,
	)

	instance.setVariableValues({
		media_slot_selected_number: newSelectedNumber,
		media_slot_selected_filename: instance.getVariableValue(`media_slot${newSelectedNumber}`),
	})
}

function selectImageSlot(instance, selectionValue, delta = false) {
	let newSelectedNumber = getNewSelectedNumber(
		selectionValue,
		instance.getVariableValue('image_slot_selected_number'),
		numberOfImagesSlots,
		delta,
	)

	instance.setVariableValues({
		image_slot_selected_number: newSelectedNumber,
		image_slot_selected_filename: instance.getVariableValue(`image_slot${newSelectedNumber}`),
	})
}
