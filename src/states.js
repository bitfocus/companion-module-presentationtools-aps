import {
	numberOfPresentationSlots,
	numberOfMediaPlayerSlots,
	minNumberOfPresentationFolderFiles,
	numberOfPresentationFolders,
	minNumberOfMediaFolderFiles,
	numberOfMediaFolders,
} from './constants.js'
import * as choices from './choices.js'
import * as utils from './utils.js'
export function generateCaptureStates() {
	var cchoices = choices.getChoicesForCapture()
	var states = new Object()
	for (var i = cchoices.length - 1; i >= 0; i--) {
		var ci = cchoices[i].id
		states[ci] = false
	}
	return states
}
export function generateDisplayStates() {
	var dchoices = choices.getChoicesForDisplay()
	var states = new Object()
	for (var i = dchoices.length - 1; i >= 0; i--) {
		var di = dchoices[i].id
		states[di] = new Object()
		states[di].loaded = false
		states[di].displayed = false
	}
	return states
}
export function generateSlotStates() {
	var schoices = choices.getChoicesForSlot()
	var states = new Object()
	for (var i = numberOfPresentationSlots - 1; i >= 0; i--) {
		const si = schoices[i].id
		states[si] = new Object()
		states[si].exists = false
		states[si].opened = false
	}
	return states
}
export function generatePresentationFolderStates() {
	var schoices = choices.getChoicesForPresentationFolder()
	var states = new Object()
	for (var i = numberOfPresentationFolders - 1; i >= 0; i--) {
		const si = schoices[i].id
		states[si] = new Object()
		states[si].exists = false
	}
	return states
}
export function generateMediaFolderStates() {
	var schoices = choices.getChoicesForMediaFolder()
	var states = new Object()
	for (var i = numberOfMediaFolders - 1; i >= 0; i--) {
		const si = schoices[i].id
		states[si] = new Object()
		states[si].exists = false
	}
	return states
}
export function generateSlotCaptureStates() {
	var cchoices = choices.getChoicesForSlot()
	var states = new Object()
	for (var i = cchoices.length - 1; i >= 0; i--) {
		var ci = cchoices[i].id
		states[ci] = false
	}
	return states
}
export function generateFolderCaptureStates() {
	var cchoices = choices.getChoicesForPresentationFolder()
	var states = new Object()
	for (var i = cchoices.length - 1; i >= 0; i--) {
		var ci = cchoices[i].id
		states[ci] = false
	}
	return states
}
function doUpdateDisplayStates(states, data) {
	const key = 'Display' + (data.displayIndex + 1)
	for (const k in states) {
		states[k].displayed = false
		if (key === k) {
			states[key].displayed = true
		}
	}
	states.DisplayTest.displayed = data.displayTest
	states.Freeze.displayed = data.displayFreeze
	states.Blackout.displayed = data.displayBlack
}
export function updateStates(states, data) {
	// DisplayTest
	states.DisplayTest.loaded = true
	// Freeze
	states.Freeze.loaded = true
	// Blackout
	states.Blackout.loaded = true

	for (var i = data.isLoaded.length; i > 0; i--) {
		var key = 'Display' + i
		states[key].loaded = data.isLoaded[i - 1]
	}

	doUpdateDisplayStates(states, data)
}
export function updateDisplayStates(states, data) {
	doUpdateDisplayStates(states, data)
}
export function updateCaptureStates(states, index) {
	const key = 'Capture' + (index + 1)
	for (const k in states) {
		if (key === k) {
			states[k] = true
		} else {
			states[k] = false
		}
	}
}
export function uploadLoadStates(states, index) {
	const key = 'Display' + (index + 1)
	for (const k in states) {
		if (key === k) {
			states[key].loaded = true
		}
	}
}
export function updateUnloadStates(states, index) {
	const key = 'Display' + (index + 1)
	for (const k in states) {
		if (key === k) {
			states[key].loaded = false
		}
	}
}
export function updateSlotStates(states, data) {
	for (var i = numberOfPresentationSlots; i > 0; i--) {
		const si = 'Slot' + i
		states[si].exists = data.exists[i - 1]
		states[si].opened = data.opened[i - 1]
	}
}
export function updatePresentationFolderStates(states, data) {
	for (var i = numberOfPresentationFolders; i > 0; i--) {
		const si = 'Folder' + i
		states[si].exists = data.exists[i - 1]
	}
}
export function updatePresentationFileOpenStates(states, openedFileIndex, useNumberedSystem = false) {
	let filesState = states.filesState
	let numberOfFiles = states.filesList.length
	if (!useNumberedSystem) {
		for (var i = Math.max(minNumberOfPresentationFolderFiles, numberOfFiles); i > 0; i--) {
			const si = 'File' + i
			filesState[si].opened = false
			if (i == openedFileIndex + 1) filesState[si].opened = true
		}
	} else {
		const numberedFiles = new Map()

		states.filesList.forEach((file) => {
			let fileName = utils.getNameFromPath(file)
			const match = fileName.match(/^(\d+)/)
			if (match) {
				const slotNumber = parseInt(match[1], 10)
				if (!numberedFiles.has(slotNumber)) {
					numberedFiles.set(slotNumber, file)
				}
			}
		})

		for (var i = Math.max(minNumberOfPresentationFolderFiles, numberOfFiles); i > 0; i--) {
			const si = 'File' + i
			if (filesState.hasOwnProperty(si)) {
				filesState[si].opened = false
			}
		}

		if (openedFileIndex >= 0) {
			let openedFilePath = states.originalFilesList[openedFileIndex]
			numberedFiles.forEach((filePath, slotNumber) => {
				if (openedFilePath == filePath) {
					const si = 'File' + slotNumber
					states.filesState[si].opened = true
				}
			})
		}
	}
}
export function updateMediaFolderStates(states, data) {
	for (var i = numberOfMediaFolders; i > 0; i--) {
		const si = 'Folder' + i
		states[si].exists = data.exists[i - 1]
	}
}
export function updateSlotCaptureStates(states, index) {
	const key = 'Slot' + (index + 1)
	for (const k in states) {
		if (key === k) {
			states[k] = true
		} else {
			states[k] = false
		}
	}
}
export function updateFolderCaptureStates(states, index) {
	const key = 'Folder' + (index + 1)
	for (const k in states) {
		if (key === k) {
			states[k] = true
		} else {
			states[k] = false
		}
	}
}
export function updateWatchedPresentationFolderState(states, data, useNumberedSystem = false) {
	states.name = data.name
	states.number = data.number
	states.originalFilesList = data.files_list
	if (!useNumberedSystem) {
		states.filesList = data.files_list

		let numberOfFiles = states.filesList.length
		for (var i = Math.max(minNumberOfPresentationFolderFiles, numberOfFiles); i > 0; i--) {
			const si = 'File' + i
			states.filesState[si] = new Object()
			states.filesState[si].opened = false
			states.filesState[si].exists = false

			if (i <= numberOfFiles) states.filesState[si].exists = true
		}
	} else {
		let maxFileNumberPrefix = 0
		const numberedFiles = new Map()

		data.files_list.forEach((file) => {
			let fileName = utils.getNameFromPath(file)
			const match = fileName.match(/^(\d+)/)
			if (match) {
				const slotNumber = parseInt(match[1], 10)
				maxFileNumberPrefix = Math.max(maxFileNumberPrefix, slotNumber)
				if (!numberedFiles.has(slotNumber)) {
					numberedFiles.set(slotNumber, file)
				}
			}
		})

		for (let i = 1; i <= Math.max(minNumberOfPresentationFolderFiles, maxFileNumberPrefix); i++) {
			const si = 'File' + i
			states.filesState[si] = {
				opened: false,
				exists: false,
			}
		}

		states.filesList = new Array(Math.max(minNumberOfPresentationFolderFiles, maxFileNumberPrefix)).fill('')
		numberedFiles.forEach((filename, slotNumber) => {
			states.filesList[slotNumber - 1] = filename
			const si = 'File' + slotNumber
			states.filesState[si] = {
				exists: true,
			}
		})
	}
}
export function updateWatchedMediaFolderState(states, data) {
	states.name = data.name
	states.number = data.number
	states.filesList = data.files_list
}

export function generateMediaSlotStates() {
	var schoices = choices.getChoicesForMediaPlayer()
	var states = new Object()
	states['any_media_loaded'] = new Object()
	states['any_media_loaded'].loaded = false
	for (var i = numberOfMediaPlayerSlots - 1; i >= 0; i--) {
		const si = schoices[i].id
		states[si] = new Object()
		states[si].playing = false
		states[si].loaded = false
	}
	return states
}
export function updateMediaPlayerState(mediaPlayerState, data) {
	mediaPlayerState.playing = data.Media_playback_state == 'playing'
	mediaPlayerState.paused = data.Media_playback_state == 'paused'
	mediaPlayerState.loop_on = data.Media_player_loop_status == 'on'
	mediaPlayerState.fade_on = data.Media_player_fade_status == 'on'
	mediaPlayerState.hold_at_end_on = data.Media_player_hold_at_end_status == 'on'
	mediaPlayerState.slots['any_media_loaded'].loaded = false

	// Slots
	for (var i = numberOfMediaPlayerSlots; i > 0; i--) {
		const si = 'Load_MediaPlayer#' + i
		if (data.Media_playing == i) {
			mediaPlayerState.slots[si].playing = true
		} else {
			mediaPlayerState.slots[si].playing = false
		}

		if (data.Media_loaded == i) {
			mediaPlayerState.slots[si].loaded = true
			mediaPlayerState.slots['any_media_loaded'].loaded = true
		} else {
			mediaPlayerState.slots[si].loaded = false
		}
	}
}

// Presentation preparation: `presentation_preparing` for native presentations, and the
// webpage preparation actions for Google Slides, as documented in the APS API v2.
export function generatePreparationState() {
	return {
		presentation: {
			isPreparing: false,
			commandType: null,
			slot: null,
			targetPath: null,
			watchedFolderNumber: null,
			watchedFolderIndex: null,
		},
		webpage: {
			openingGoogleSlides: false,
			fullscreenGoogleSlides: false,
			targetUrl: null,
		},
	}
}

// Every frame replaces the stored context. Returns false for a frame without the required Boolean.
export function updatePresentationPreparationState(state, data) {
	if (typeof data?.is_preparing !== 'boolean') return false
	const commandTypes = ['direct_path', 'slot', 'next', 'previous']
	const commandType = commandTypes.includes(data.command_type) ? data.command_type : null
	const slot =
		commandType === 'slot' && Number.isInteger(data.slot) && data.slot >= 1 && data.slot <= numberOfPresentationSlots
			? data.slot
			: null
	const targetPath =
		typeof data.to === 'string' && data.to.trim() !== '' && data.to.trim() !== '-' ? data.to.trim() : null
	state.presentation = {
		isPreparing: data.is_preparing,
		commandType,
		slot,
		targetPath,
		watchedFolderNumber: Number.isInteger(data.watched_folder_number) ? data.watched_folder_number : null,
		watchedFolderIndex:
			Number.isSafeInteger(data.to_watched_folder_index) && data.to_watched_folder_index >= 0
				? data.to_watched_folder_index
				: null,
	}
	return true
}

// part is 'open' (seamless_open_webpage_in_progress) or 'fullscreen' (seamless_fs_in_progress).
export function updateWebpagePreparationState(state, part, data) {
	const action = part === 'open' ? 'seamless_open_webpage_in_progress' : 'seamless_fs_in_progress'
	const googleSlides = data?.[action] === true && data?.is_google_slides === true
	if (part === 'open') {
		state.webpage.openingGoogleSlides = googleSlides
	} else {
		state.webpage.fullscreenGoogleSlides = googleSlides
	}
	if (googleSlides) {
		state.webpage.targetUrl = typeof data.to_url === 'string' && data.to_url !== '' ? data.to_url : null
	} else if (!state.webpage.openingGoogleSlides && !state.webpage.fullscreenGoogleSlides) {
		state.webpage.targetUrl = null
	}
}

export function isGoogleSlidesPreparing(state) {
	return state.webpage.openingGoogleSlides || state.webpage.fullscreenGoogleSlides
}

export function isAnyPresentationPreparing(state) {
	return state.presentation.isPreparing || isGoogleSlidesPreparing(state)
}

export function getPreparingSlot(state) {
	const presentation = state.presentation
	return presentation.isPreparing && presentation.commandType === 'slot' ? presentation.slot : null
}

// Returns the 'File<n>' key of the watched-folder file being prepared, or null. The API index refers
// to APS's own file list; the key follows this module's list, which differs with numbered-only sorting.
export function getPreparingPresentationFileKey(watchedState, state) {
	const presentation = state.presentation
	if (!presentation.isPreparing) return null
	const apsFiles = Array.isArray(watchedState.originalFilesList) ? watchedState.originalFilesList : []
	let targetPath = presentation.targetPath
	const index = presentation.watchedFolderIndex
	if (
		index !== null &&
		index < apsFiles.length &&
		presentation.watchedFolderNumber === watchedState.number &&
		(!targetPath || apsFiles[index] === targetPath)
	) {
		targetPath = apsFiles[index]
	}
	if (!targetPath) return null
	const position = watchedState.filesList.indexOf(targetPath)
	return position >= 0 ? 'File' + (position + 1) : null
}
