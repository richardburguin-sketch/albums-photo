import {
  indexChosenPhotos,
  indexPickedFiles,
  registerFolderInput,
  registerPhotosInput,
} from './folderPicker';

// Non-standard attribute, not in React's types
const directoryAttributes = { webkitdirectory: '', directory: '' };

/** Hidden fallback folder input (Firefox, Safari, automated tests). Rendered once by the app. */
export function FolderInput() {
  return (
    <input
      ref={registerFolderInput}
      type="file"
      multiple
      hidden
      data-testid="folder-input"
      {...directoryAttributes}
      onChange={(event) => {
        indexPickedFiles(event.currentTarget.files);
        // Allows picking the same folder again later
        event.currentTarget.value = '';
      }}
    />
  );
}

/**
 * Hidden photo input of « Choisir des photos » (EV-23): on a phone, it opens the gallery picker.
 * Rendered once by the app.
 */
export function PhotosInput() {
  return (
    <input
      ref={registerPhotosInput}
      type="file"
      multiple
      hidden
      accept="image/*"
      data-testid="photos-input"
      onChange={(event) => {
        indexChosenPhotos(event.currentTarget.files);
        event.currentTarget.value = '';
      }}
    />
  );
}
