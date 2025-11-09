# 🧭 Wayfinder - Job Application Autofill Extension

A powerful browser extension that automatically fills job application forms with your saved profile information, saving you time and ensuring consistency across applications.

## Features

- **Smart Field Detection**: Automatically identifies and fills common form fields including:
  - Personal information (name, contact details, address)
  - Professional details (current job, experience, resume URL)
  - Education information (degree, university, graduation year)
  - Social profiles (LinkedIn, GitHub, portfolio)

- **Intelligent Matching**: Uses pattern matching to recognize fields even when they have different names or formats

- **Easy Profile Management**: User-friendly popup interface with organized tabs for different information categories

- **Manual & Auto Mode**: Choose between automatic filling on page load or manual triggering

- **Visual Feedback**: Highlights filled fields briefly so you can see what was autofilled

- **Privacy-Focused**: All data is stored locally in your browser using Chrome's sync storage

## Installation

### Loading the Extension in Chrome/Edge

1. Download or clone this repository
2. Add icon files to the `icons/` directory (see `icons/README.md`)
3. Open Chrome/Edge and navigate to `chrome://extensions/` (or `edge://extensions/`)
4. Enable "Developer mode" in the top right corner
5. Click "Load unpacked"
6. Select the `wayfinder-extension` directory
7. The extension should now appear in your browser toolbar

### Loading in Firefox

1. Navigate to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select the `manifest.json` file from the extension directory

Note: For Firefox, you may need to modify the manifest for full compatibility.

## Usage

### Setting Up Your Profile

1. Click the Wayfinder extension icon in your browser toolbar
2. Fill out your information across the four tabs:
   - **Personal**: Name, date of birth
   - **Contact**: Email, phone, address, social profiles
   - **Experience**: Job title, company, years of experience, resume URL
   - **Education**: University, degree, major, GPA
3. Click "Save Profile" to store your information

### Autofilling Forms

**Automatic Mode** (Default):
- Simply navigate to any job application page
- The extension will automatically detect and fill form fields after 1.5 seconds
- Filled fields will briefly flash green

**Manual Mode**:
1. Navigate to the job application page
2. Click the Wayfinder extension icon
3. Click the "Autofill Current Page" button
4. Review the filled fields

**Disabling Auto-fill**:
- Click the extension icon
- Uncheck "Auto-fill enabled" at the bottom of the popup

### Additional Features

- **Context Menu**: Right-click on any form field and select "Autofill this form" (Chrome only)
- **Clear Data**: Click "Clear All" button in the popup to remove all saved information

## Supported Websites

Wayfinder works on most job application platforms, including:
- LinkedIn Jobs
- Indeed
- Greenhouse
- Lever
- Workday
- Custom company career pages
- And many more!

The extension uses intelligent field matching, so it works even on sites with custom form structures.

## Privacy & Security

- All data is stored locally using Chrome's `chrome.storage.sync` API
- No data is sent to external servers
- Your information is only shared with websites you explicitly visit
- You can clear all data at any time

## File Structure

```
wayfinder-extension/
├── manifest.json       # Extension configuration
├── popup.html          # Popup UI structure
├── popup.js            # Popup logic and storage management
├── popup.css           # Popup styling
├── content.js          # Content script for form detection and autofill
├── background.js       # Background service worker
├── icons/              # Extension icons (16px, 48px, 128px)
└── README.md           # This file
```

## Development

### Technologies Used
- Manifest V3 (latest Chrome extension standard)
- Vanilla JavaScript (no dependencies)
- Chrome Storage Sync API
- Content Scripts for DOM manipulation

### Customization

**Adding New Field Types:**
Edit the `FIELD_MAPPINGS` object in `content.js` to add new field patterns:

```javascript
const FIELD_MAPPINGS = {
  yourField: ['field-name', 'field-id', 'field-pattern'],
  // ... more fields
};
```

**Styling:**
Modify `popup.css` to customize the appearance of the popup interface.

## Troubleshooting

**Extension not filling fields:**
- Make sure you've saved your profile in the popup
- Try clicking "Autofill Current Page" manually
- Refresh the page after installing the extension
- Check browser console for any error messages

**Some fields not being filled:**
- The field names might not match our patterns
- You can help by reporting the website so we can add support

**Extension icon not showing:**
- Add icon files (icon16.png, icon48.png, icon128.png) to the `icons/` directory

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Add support for more field patterns

## License

MIT License - Feel free to use and modify as needed.

## Disclaimer

This extension is for personal use to streamline your job application process. Always review autofilled information before submitting applications to ensure accuracy.
