import { indexPickedFiles, registerFolderInput } from './folderPicker';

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
