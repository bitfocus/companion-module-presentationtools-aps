import {
	numberOfPresentationSlots,
	numberOfMediaPlayerSlots,
	minNumberOfPresentationFolderFiles,
	numberOfPresentationFolders,
	numberOfImagesSlots,
	minNumberOfMediaFolderFiles,
	numberOfMediaFolders,
	minNumberOfTabs,
	minNumberOfPowerPointSectionPresets,
} from './constants.js'
import * as utils from './utils.js'

export const SETTINGS_VARIABLE_DEFINITIONS = [
	{ name: 'settings: Main presenter screen selection', variableId: 'settings_main_presenter_screen_selection' },
	{
		name: 'settings: Main presenter screen configured display ID',
		variableId: 'settings_main_presenter_screen_configured_display_id',
	},
	{
		name: 'settings: Main presenter screen effective display ID',
		variableId: 'settings_main_presenter_screen_effective_display_id',
	},
	{
		name: 'settings: Main presenter screen effective display name',
		variableId: 'settings_main_presenter_screen_effective_display_name',
	},
	{ name: 'settings: Presentation file handling', variableId: 'settings_presentation_file_handling' },
	{ name: 'settings: Seamless switching', variableId: 'settings_seamless_switching' },
	{ name: 'settings: Run at system startup enabled', variableId: 'settings_run_at_system_startup_enabled' },
	{
		name: 'settings: Toggle images on/off with one button',
		variableId: 'settings_toggle_images_on_off_with_one_button',
	},
	{ name: 'settings: PowerPoint hide presenter (mac)', variableId: 'settings_powerpoint_hide_presenter' },
	{ name: 'settings: Google Slides use presenter view', variableId: 'settings_google_slides_use_presenter_view' },
	{ name: 'settings: PDF controlled program', variableId: 'settings_pdf_controlled_program' },
	{ name: 'settings: Automatically check for updates', variableId: 'settings_automatically_check_for_updates' },
	{ name: 'settings: Installed presentation apps', variableId: 'settings_installed_presentation_apps' },
]

// PowerPoint section variables exist for every section APS reports, and never for fewer than the presets cover.
export function getPowerPointSectionVariableCount(self) {
	return Math.max(minNumberOfPowerPointSectionPresets, self.powerPointSectionsState.sections.length)
}

// The variable definitions for the platform and the lists APS reports right now, keyed by variable ID.
export function getVariableDefinitions(self) {
	var variables = [
		{ name: 'Presentation: Previous in folder', variableId: 'Presentation_previous' },
		{ name: 'Presentation: Current', variableId: 'Presentation_current' },
		{ name: 'Presentation: Next in folder', variableId: 'Presentation_next' },
		{ name: 'Presentation: Notes', variableId: 'Presentation_notes' },
		{
			name: 'Presentation: Selected in watched presentation folder (Name)',
			variableId: 'watched_presentation_folder_selected_presentation_name',
		},
		{
			name: 'Presentation: Selected in watched presentation folder (Path)',
			variableId: 'watched_presentation_folder_selected_presentation_path',
		},
		{
			name: 'Presentation: Selected in watched presentation folder (Number)',
			variableId: 'watched_presentation_folder_selected_presentation_number',
		},
		{
			name: 'Presentation: Watched presentation folder total files count',
			variableId: 'watched_presentation_folder_total_files_count',
		},

		{ name: 'Presentation: Preparing (opening)', variableId: 'presentation_preparing' },
		{ name: 'Presentation: Preparing (Name)', variableId: 'presentation_preparing_name' },
		{ name: 'Presentation: Preparing slot (Number)', variableId: 'presentation_preparing_slot' },
		{
			name: 'Presentation: Preparing in watched presentation folder (Number)',
			variableId: 'presentation_preparing_folder_file_number',
		},

		{ name: 'Presentation: Selected slot (Number)', variableId: 'presentation_slot_selected_number' },
		{ name: 'Presentation: Selected slot (Name)', variableId: 'presentation_slot_selected_filename' },

		{ name: 'Media player: Selected slot (Number)', variableId: 'media_slot_selected_number' },
		{ name: 'Media player: Selected slot (Name)', variableId: 'media_slot_selected_filename' },

		{ name: 'Still image: Selected slot (Number)', variableId: 'image_slot_selected_number' },
		{ name: 'Still image: Selected slot (Name)', variableId: 'image_slot_selected_filename' },

		{
			name: 'Media Player: Selected in watched media folder (Name)',
			variableId: 'watched_media_folder_selected_media_name',
		},
		{
			name: 'Media Player: Selected in watched media folder (Path)',
			variableId: 'watched_media_folder_selected_media_path',
		},
		{
			name: 'Media Player: Selected in watched media folder (Number)',
			variableId: 'watched_media_folder_selected_media_number',
		},
		{
			name: 'Media Player: Watched media folder total files count',
			variableId: 'watched_media_folder_total_files_count',
		},

		{ name: 'Slide: Current', variableId: 'slide_number' },
		{ name: 'Slide: Total number', variableId: 'slides_count' },
		{ name: 'Slide: Current build', variableId: 'Slides_current_build' },
		{ name: 'Slide: Builds count', variableId: 'Slides_builds_count' },
		{ name: 'Video: Duration', variableId: 'PowerPoint_media_duration' },
		{ name: 'Video: Current position', variableId: 'PowerPoint_media_current_position' },
		{ name: 'Video: Time left', variableId: 'PowerPoint_media_time_left' },
		{ name: 'Video: State', variableId: 'PowerPoint_media_state' },
		{ name: 'Slide: Current (Powerpoint)', variableId: 'Powerpoint_slide_number' },
		{ name: 'Slide: Total number (Powerpoint)', variableId: 'Powerpoint_slides_count' },
		{ name: 'Slide: Current build (Powerpoint)', variableId: 'Powerpoint_Slides_current_build' },
		{ name: 'Slide: Builds count (Powerpoint)', variableId: 'Powerpoint_Slides_builds_count' },
		{ name: 'PowerPoint section: Available', variableId: 'Powerpoint_sections_available' },
		{ name: 'PowerPoint section: Current section index', variableId: 'Powerpoint_sections_current_index' },
		{ name: 'PowerPoint section: Current section ID', variableId: 'Powerpoint_sections_current_id' },
		{ name: 'PowerPoint section: Current section name', variableId: 'Powerpoint_sections_current_name' },
		{
			name: 'PowerPoint section: Current slide in section',
			variableId: 'Powerpoint_sections_current_slide_in_section',
		},
		{ name: 'PowerPoint section: Sections count', variableId: 'Powerpoint_sections_count' },
		{ name: 'Media player: Playing media', variableId: 'Media_playing' },
		{ name: 'Media player: Loaded media', variableId: 'Media_loaded' },
		{ name: 'Media player: Playing media filename', variableId: 'Media_playing_filename' },
		{ name: 'Media player: Loaded media filename', variableId: 'Media_loaded_filename' },
		{ name: 'Media player: Playback state', variableId: 'Media_playback_state' },
		{ name: 'Media player: Time left', variableId: 'Media_time_left' },
		{ name: 'Media player: Time elapsed', variableId: 'Media_time_elapsed' },
		{ name: 'Media player: Time duration', variableId: 'Media_time_duration' },
		...SETTINGS_VARIABLE_DEFINITIONS,
		{ name: 'Connected machine: Name', variableId: 'connected_machine_name' },
		{ name: 'Connected machine: PC tag', variableId: 'connected_machine_computer_tag' },
		{ name: 'Connected machine: Hostname', variableId: 'connected_machine_hostname' },
		{ name: 'Connected machine: Instance ID', variableId: 'connected_machine_instance_id' },
		{ name: 'Connected machine: Platform (Mac or PC)', variableId: 'connected_machine_platform' },
		{ name: 'Connected machine: APS version', variableId: 'connected_machine_aps_version' },
		{ name: 'Connected machine: Licence (Licensed, Trial or Unknown)', variableId: 'connected_machine_licence' },
		{ name: 'Connected machine: Trial time left', variableId: 'connected_machine_trial_time_left' },
	]
	const numberOfPowerPointSectionVariables = getPowerPointSectionVariableCount(self)
	for (let i = 1; i <= numberOfPowerPointSectionVariables; i++) {
		variables.push(
			{ name: `PowerPoint section ${i}: ID`, variableId: `Powerpoint_section${i}_id` },
			{ name: `PowerPoint section ${i}: Name`, variableId: `Powerpoint_section${i}_name` },
			{ name: `PowerPoint section ${i}: First slide index`, variableId: `Powerpoint_section${i}_first_slide_index` },
			{ name: `PowerPoint section ${i}: Slides count`, variableId: `Powerpoint_section${i}_slides_count` },
		)
	}
	for (let i = 1; i <= numberOfPresentationSlots; i++) {
		variables.push({
			name: `Presentation Slot ${i}`,
			variableId: `presentation_slot${i}`,
		})
	}
	for (let i = 1; i <= numberOfImagesSlots; i++) {
		variables.push({
			name: `Image Slot ${i}`,
			variableId: `image_slot${i}`,
		})
	}
	for (let i = 1; i <= numberOfPresentationFolders; i++) {
		variables.push({
			name: `Presentation Folder ${i}`,
			variableId: `presentation_folder${i}`,
		})
	}
	for (let i = 1; i <= numberOfMediaFolders; i++) {
		variables.push({
			name: `Media Folder ${i}`,
			variableId: `media_folder${i}`,
		})
	}

	variables.push({
		name: `Watched Presentation Folder Name`,
		variableId: `watched_presentation_folder_name`,
	})
	variables.push({
		name: `Watched Presentation Folder number`,
		variableId: `watched_presentation_folder_number`,
	})

	for (
		let i = 1;
		i <= Math.max(minNumberOfPresentationFolderFiles, self.watchedPresentationFolderState.filesList.length);
		i++
	) {
		variables.push({
			name: `Presentation Folder File ${i}`,
			variableId: `presentation_folder_file${i}`,
		})
	}

	variables.push({
		name: `Watched Media Folder Name`,
		variableId: `watched_media_folder_name`,
	})
	variables.push({
		name: `Watched Media Folder number`,
		variableId: `watched_media_folder_number`,
	})

	for (let i = 1; i <= Math.max(minNumberOfMediaFolderFiles, self.watchedMediaFolderState.filesList.length); i++) {
		variables.push({
			name: `Media Folder File ${i}`,
			variableId: `media_folder_file${i}`,
		})
	}

	for (let i = 1; i <= numberOfMediaPlayerSlots; i++) {
		variables.push({
			name: `Media ${i}`,
			variableId: `media_slot${i}`,
		})
	}

	variables.push({
		name: `tab title current`,
		variableId: `tab_title_current`,
	})
	variables.push({
		name: `tab url current`,
		variableId: `tab_url_current`,
	})
	for (let i = 1; i <= Math.max(self.browserState.tabsList.length, minNumberOfTabs); i++) {
		variables.push({
			name: `tab title ${i}`,
			variableId: `tab_title${i}`,
		})

		variables.push({
			name: `tab url ${i}`,
			variableId: `tab_url${i}`,
		})
	}

	const hiddenVariable = (variableId) =>
		(!utils.supportsPowerPointMediaControl(self.apsPlatform) && variableId.startsWith('PowerPoint_media_')) ||
		(!utils.supportsPowerPointSlideVariables(self.apsPlatform) &&
			(variableId === 'Powerpoint_slide_number' || variableId === 'Powerpoint_slides_count'))
	return Object.fromEntries(
		variables
			.filter((variable) => !hiddenVariable(variable.variableId))
			.map((variable) => [variable.variableId, { name: variable.name }]),
	)
}
