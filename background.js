// Background service worker for Wayfinder extension

// Initialize extension on install
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Wayfinder extension installed');

    // Set default settings
    chrome.storage.sync.set({
      autoFillEnabled: true
    });

    // Open welcome page or instructions (optional)
    // chrome.tabs.create({ url: 'welcome.html' });
  } else if (details.reason === 'update') {
    console.log('Wayfinder extension updated');
  }
});

// Handle messages from content scripts or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getProfile') {
    // Retrieve and return user profile
    chrome.storage.sync.get('userProfile', (result) => {
      sendResponse({ profile: result.userProfile || null });
    });
    return true; // Keep channel open for async response
  }

  if (request.action === 'saveProfile') {
    // Save user profile
    chrome.storage.sync.set({ userProfile: request.profile }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// Context menu for quick autofill (optional enhancement)
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'autofill',
    title: 'Autofill this form',
    contexts: ['editable']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'autofill' && tab.id) {
    chrome.tabs.sendMessage(tab.id, { action: 'autofill' });
  }
});

// Listen for keyboard shortcuts (can be configured in manifest)
chrome.commands?.onCommand.addListener((command) => {
  if (command === 'autofill-page') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'autofill' });
      }
    });
  }
});

console.log('Wayfinder background service worker loaded');
