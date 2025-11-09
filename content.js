// Content script for detecting and autofilling job application forms

// Field mapping - maps common input names/ids/labels to profile keys
const FIELD_MAPPINGS = {
  // Name fields
  firstName: ['firstname', 'first-name', 'first_name', 'fname', 'givenname', 'given-name'],
  lastName: ['lastname', 'last-name', 'last_name', 'lname', 'surname', 'familyname', 'family-name'],
  fullName: ['name', 'full-name', 'full_name', 'fullname', 'your-name', 'applicant-name'],

  // Contact fields
  email: ['email', 'e-mail', 'email-address', 'emailaddress', 'mail'],
  phone: ['phone', 'telephone', 'mobile', 'phonenumber', 'phone-number', 'phone_number', 'tel'],

  // Address fields
  address: ['address', 'street', 'street-address', 'address1', 'address-line-1', 'streetaddress'],
  city: ['city', 'town', 'locality'],
  state: ['state', 'province', 'region', 'state-province'],
  zipCode: ['zip', 'zipcode', 'postal', 'postalcode', 'postal-code', 'postcode'],
  country: ['country'],

  // Professional links
  linkedin: ['linkedin', 'linkedin-url', 'linkedin-profile'],
  website: ['website', 'portfolio', 'personal-website', 'portfolio-url'],
  github: ['github', 'github-url', 'github-profile'],

  // Work experience
  currentJobTitle: ['jobtitle', 'job-title', 'current-title', 'position', 'title', 'role'],
  currentCompany: ['company', 'employer', 'current-company', 'organization'],
  yearsExperience: ['experience', 'years-experience', 'years-of-experience', 'yoe'],

  // Education
  university: ['university', 'college', 'school', 'education', 'institution'],
  degree: ['degree', 'education-level'],
  major: ['major', 'field-of-study', 'field', 'specialization'],
  graduationYear: ['graduation-year', 'grad-year', 'year-graduated'],
  gpa: ['gpa', 'grade'],

  // Other
  dateOfBirth: ['dob', 'date-of-birth', 'birthdate', 'birthday'],
  resumeUrl: ['resume', 'cv', 'resume-url', 'cv-url'],
  coverLetter: ['cover-letter', 'coverletter', 'letter', 'motivation']
};

// Check if a string matches any of the patterns
function matchesPattern(str, patterns) {
  if (!str) return false;
  const normalized = str.toLowerCase().replace(/[\s_-]/g, '');

  return patterns.some(pattern => {
    const normalizedPattern = pattern.toLowerCase().replace(/[\s_-]/g, '');
    return normalized.includes(normalizedPattern) || normalizedPattern.includes(normalized);
  });
}

// Find the best matching profile key for an input field
function findProfileKey(input) {
  // Check common attributes
  const attributes = [
    input.name,
    input.id,
    input.placeholder,
    input.getAttribute('aria-label'),
    input.getAttribute('autocomplete')
  ];

  // Also check associated label
  let labelText = '';
  if (input.id) {
    const label = document.querySelector(`label[for="${input.id}"]`);
    if (label) {
      labelText = label.textContent;
    }
  }

  attributes.push(labelText);

  // Try to match against our field mappings
  for (const [profileKey, patterns] of Object.entries(FIELD_MAPPINGS)) {
    for (const attr of attributes) {
      if (matchesPattern(attr, patterns)) {
        return profileKey;
      }
    }
  }

  return null;
}

// Autofill a single input field
function fillInput(input, value) {
  if (!value || !input) return false;

  // Skip if field is disabled or read-only
  if (input.disabled || input.readOnly) return false;

  // Set value based on input type
  if (input.type === 'checkbox') {
    input.checked = Boolean(value);
  } else {
    input.value = value;
  }

  // Trigger events to ensure the page recognizes the change
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  input.dispatchEvent(new Event('blur', { bubbles: true }));

  return true;
}

// Main autofill function
async function autofillForms() {
  try {
    // Get user profile from storage
    const result = await chrome.storage.sync.get('userProfile');
    const profile = result.userProfile;

    if (!profile) {
      console.log('No profile data found');
      return;
    }

    let filledCount = 0;

    // Find all input fields, textareas, and select elements
    const inputs = document.querySelectorAll('input, textarea, select');

    inputs.forEach(input => {
      const profileKey = findProfileKey(input);

      if (profileKey && profile[profileKey]) {
        const success = fillInput(input, profile[profileKey]);
        if (success) {
          filledCount++;
          // Add visual feedback
          input.style.transition = 'background-color 0.3s';
          input.style.backgroundColor = '#d4edda';
          setTimeout(() => {
            input.style.backgroundColor = '';
          }, 1000);
        }
      }
    });

    console.log(`Autofilled ${filledCount} fields`);

    // Show notification
    showNotification(`Autofilled ${filledCount} fields`);
  } catch (error) {
    console.error('Error during autofill:', error);
    showNotification('Error during autofill', 'error');
  }
}

// Show notification to user
function showNotification(message, type = 'success') {
  // Remove existing notification if present
  const existing = document.getElementById('wayfinder-notification');
  if (existing) {
    existing.remove();
  }

  const notification = document.createElement('div');
  notification.id = 'wayfinder-notification';
  notification.textContent = `🧭 Wayfinder: ${message}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'error' ? '#f8d7da' : '#d4edda'};
    color: ${type === 'error' ? '#721c24' : '#155724'};
    padding: 15px 20px;
    border-radius: 5px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    z-index: 10000;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    border: 1px solid ${type === 'error' ? '#f5c6cb' : '#c3e6cb'};
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'autofill') {
    autofillForms();
    sendResponse({ success: true });
  }
  return true;
});

// Auto-fill on page load if enabled
async function checkAutoFill() {
  const settings = await chrome.storage.sync.get('autoFillEnabled');
  if (settings.autoFillEnabled !== false) {
    // Wait a bit for page to fully load
    setTimeout(() => {
      autofillForms();
    }, 1500);
  }
}

// Run on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', checkAutoFill);
} else {
  checkAutoFill();
}
