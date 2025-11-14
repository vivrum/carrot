// Saves options to chrome.storage
function save_options() {
  var apiKey = document.getElementById('apiKey').value;
  chrome.storage.local.set({
    apiKey: apiKey
  }, function() {
    // Update status to let user know options were saved.
    var status = document.getElementById('status');
    status.textContent = 'Options saved.';
    setTimeout(function() {
      status.textContent = '';
    }, 750);
  });
}

// Restores input box state using the preferences
// stored in chrome.storage.
function restore_options() {
  chrome.storage.local.get({
    apiKey: ''
  }, function(items) {
    document.getElementById('apiKey').value = items.apiKey;
  });
}

document.addEventListener('DOMContentLoaded', restore_options);
document.getElementById('save').addEventListener('click', save_options);
