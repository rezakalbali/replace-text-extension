# Replace Text — Chrome extension

When the **last word** you type in any `input` or `textarea` (or contenteditable) matches one of your defined words, a floating "Replace" button appears. Click it to replace that word with the defined replacement.

## Installation

1. Open Chrome and go to `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this project folder.

## Usage

1. Click the extension icon.
2. In the popup, for each replacement:
   - **Word**: The text that triggers the button when it appears as the last word (e.g. `#DIA`).
   - **Replace with**: The text to insert when you click the button (e.g. `#DAP`).
3. Click **Add**.
4. On any page, type in any input, textarea, or contenteditable; when the last word matches a defined word, the "Replace" button appears above the field (at the start side per text direction). Click it to apply the replacement.
5. If you keep typing and the end of the text no longer matches any rule, the button hides; it shows again when the last word matches.

## Files

- `manifest.json` — Extension definition (Manifest V3)
- `content.js` / `content.css` — Injected script and styles for the floating button on all pages
- `popup.html` / `popup.css` / `popup.js` — Popup UI for defining replacement rules
