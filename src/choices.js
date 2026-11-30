import {
	numberOfImagesSlots,
	numberOfPresentationSlots,
	numberOfMediaPlayerSlots,
	numberOfPresentationFolders,
	minNumberOfPresentationFolderFiles,
	numberOfMediaFolders,
	minNumberOfMediaFolderFiles,
	minNumberOfTabs,
	numberOfPowerPointSectionDropdownChoices,
} from './constants.js'
import * as utils from './utils.js'

export function getChoicesForImage() {
	const choicesList = []
	for (let i = 1; i <= numberOfImagesSlots; i++) {
		choicesList.push({ id: `Image${i}`, label: String(i) })
	}
	return choicesList
}

export function getChoicesForMedia() {
	const choicesList = []
	for (let i = 1; i <= numberOfMediaPlayerSlots; i++) {
		choicesList.push({ id: `Media${i}`, label: String(i) })
	}
	return choicesList
}

export function getChoicesForCapture() {
	return [
		{ id: 'Capture1', label: 'Image 1' },
		{ id: 'Capture2', label: 'Image 2' },
		{ id: 'Capture3', label: 'Image 3' },
		{ id: 'Capture4', label: 'Image 4' },
		{ id: 'Capture5', label: 'Image 5' },
		{ id: 'Capture6', label: 'Image 6' },
		{ id: 'Capture7', label: 'Image 7' },
		{ id: 'Capture8', label: 'Image 8' },
		{ id: 'Capture9', label: 'Image 9' },
		{ id: 'Capture10', label: 'Image 10' },
	]
}

export function getChoicesForDisplay() {
	return [
		{ id: 'Display1', label: 'Image 1' },
		{ id: 'Display2', label: 'Image 2' },
		{ id: 'Display3', label: 'Image 3' },
		{ id: 'Display4', label: 'Image 4' },
		{ id: 'Display5', label: 'Image 5' },
		{ id: 'Display6', label: 'Image 6' },
		{ id: 'Display7', label: 'Image 7' },
		{ id: 'Display8', label: 'Image 8' },
		{ id: 'Display9', label: 'Image 9' },
		{ id: 'Display10', label: 'Image 10' },

		{ id: 'DisplayTest', label: 'Test' },
		{ id: 'Freeze', label: 'Freeze' },
		{ id: 'Blackout', label: 'Black' },
	]
}

export function getChoicesForSlot() {
	const choicesList = []
	for (let i = 1; i <= numberOfPresentationSlots; i++) {
		choicesList.push({ id: `Slot${i}`, label: String(i) })
	}
	return choicesList
}

export function getChoicesForPresentationFolder() {
	const choicesList = []
	for (let i = 1; i <= numberOfPresentationFolders; i++) {
		choicesList.push({ id: `Folder${i}`, label: String(i) })
	}
	return choicesList
}

export function getChoicesForPresentationFolderFiles(filesList) {
	const choicesList = []
	for (let i = 1; i <= Math.max(minNumberOfPresentationFolderFiles, filesList.length); i++) {
		let text = `${i} - `
		if (i <= filesList.length && filesList[i - 1] != null) {
			text += utils.getNameFromPath(filesList[i - 1])
		}

		choicesList.push({ id: `File${i}`, label: text })
	}
	return choicesList
}

export function getChoicesForMediaFolder() {
	const choicesList = []
	for (let i = 1; i <= numberOfMediaFolders; i++) {
		choicesList.push({ id: `Folder${i}`, label: String(i) })
	}
	return choicesList
}

export function getChoicesForMediaFolderFiles(filesList) {
	const choicesList = []
	for (let i = 1; i <= Math.max(minNumberOfMediaFolderFiles, filesList.length); i++) {
		let text = `${i} - `
		if (i <= filesList.length && filesList[i - 1] != null) {
			text += utils.getNameFromPath(filesList[i - 1])
		}

		choicesList.push({ id: `File${i}`, label: text })
	}
	return choicesList
}

export function getChoicesForMediaPlayer() {
	const choicesList = []
	for (let i = 1; i <= numberOfMediaPlayerSlots; i++) {
		choicesList.push({ id: `Load_MediaPlayer#${i}`, label: `Media ${i}` })
	}
	return choicesList
}

export function getDeltaValues() {
	return [
		{ id: '-10', label: '-10' },
		{ id: '-1', label: '-1' },
		{ id: '1', label: '+1' },
		{ id: '10', label: '+10' },
	]
}

export function getNextPrevDeltaValues() {
	return [
		{ id: '-1', label: 'Previous' },
		{ id: '1', label: 'Next' },
	]
}

export function getItemForSelectedOption() {
	return [{ id: 'selected', label: 'Selected' }]
}

export function getChoicesForTabs(tabsList) {
	const choicesList = []
	for (let i = 1; i <= Math.max(minNumberOfTabs, tabsList.length); i++) {
		let text = `${i} - `
		if (i <= tabsList.length && tabsList[i - 1]?.title != null) {
			text += tabsList[i - 1].title
		}

		choicesList.push({ id: `Tab${i}`, label: text })
	}
	return choicesList
}

export function getChoicesForPowerPointSections(numberOfSections = 0) {
	const choicesList = []
	const numberOfChoices = Math.max(numberOfPowerPointSectionDropdownChoices, numberOfSections)
	for (let i = 1; i <= numberOfChoices; i++) {
		choicesList.push({ id: String(i), label: String(i) })
	}
	return choicesList
}
