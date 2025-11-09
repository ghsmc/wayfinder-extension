// Tab switching functionality
document.querySelectorAll('.tab-btn').forEach(button => {
  button.addEventListener('click', () => {
    const tabName = button.dataset.tab;

    // Remove active class from all tabs and buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    // Add active class to clicked button and corresponding content
    button.classList.add('active');
    document.getElementById(`${tabName}-tab`).classList.add('active');
  });
});

// Load saved profile data
async function loadProfile() {
  try {
    const result = await chrome.storage.sync.get('userProfile');
    if (result.userProfile) {
      const profile = result.userProfile;

      // Populate form fields with saved data
      Object.keys(profile).forEach(key => {
        const input = document.getElementById(key);
        if (input) {
          input.value = profile[key] || '';
        }
      });
    }

    // Load autofill toggle state
    const settings = await chrome.storage.sync.get('autoFillEnabled');
    document.getElementById('autoFillToggle').checked = settings.autoFillEnabled !== false;
  } catch (error) {
    console.error('Error loading profile:', error);
    showStatus('Error loading profile', 'error');
  }
}

// Save profile data
async function saveProfile(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const profile = {};

  for (let [key, value] of formData.entries()) {
    profile[key] = value;
  }

  try {
    await chrome.storage.sync.set({ userProfile: profile });
    showStatus('Profile saved successfully!', 'success');
  } catch (error) {
    console.error('Error saving profile:', error);
    showStatus('Error saving profile', 'error');
  }
}

// Clear all data
async function clearAllData() {
  if (confirm('Are you sure you want to clear all saved data?')) {
    try {
      await chrome.storage.sync.clear();
      document.getElementById('profileForm').reset();
      showStatus('All data cleared', 'success');
    } catch (error) {
      console.error('Error clearing data:', error);
      showStatus('Error clearing data', 'error');
    }
  }
}

// Trigger autofill on current page
async function triggerAutofill() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.id) {
      showStatus('No active tab found', 'error');
      return;
    }

    // Send message to content script to trigger autofill
    await chrome.tabs.sendMessage(tab.id, { action: 'autofill' });
    showStatus('Autofill triggered!', 'success');
  } catch (error) {
    console.error('Error triggering autofill:', error);
    showStatus('Error: Make sure you refresh the page first', 'error');
  }
}

// Toggle autofill setting
async function toggleAutoFill(e) {
  const enabled = e.target.checked;
  try {
    await chrome.storage.sync.set({ autoFillEnabled: enabled });
    showStatus(`Auto-fill ${enabled ? 'enabled' : 'disabled'}`, 'success');
  } catch (error) {
    console.error('Error saving setting:', error);
    showStatus('Error saving setting', 'error');
  }
}

// Show status message
function showStatus(message, type = 'info') {
  const statusDiv = document.getElementById('status');
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
  statusDiv.style.display = 'block';

  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 3000);
}

// Event listeners
document.getElementById('profileForm').addEventListener('submit', saveProfile);
document.getElementById('clearBtn').addEventListener('click', clearAllData);
document.getElementById('autofillBtn').addEventListener('click', triggerAutofill);
document.getElementById('autoFillToggle').addEventListener('change', toggleAutoFill);

// Load profile on popup open
loadProfile();
