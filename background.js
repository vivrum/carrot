chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.command === "ANALYZE_CHART") {
        chrome.storage.local.get('apiKey', (data) => {
            if (data.apiKey) {
                chrome.tabs.captureVisibleTab(null, { format: 'png' }, (screenshotUrl) => {
                    sendToGemini(data.apiKey, request.prompt, screenshotUrl, sender.tab.id);
                });
            } else {
                chrome.tabs.sendMessage(sender.tab.id, { command: "DISPLAY_ANALYSIS", analysis: "API key not set. Please set it in the extension options." });
            }
        });
    }
});

function sendToGemini(apiKey, prompt, screenshotUrl, tabId) {
    const apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent';

    const requestBody = {
        "contents": [{
            "parts": [
                { "text": prompt },
                {
                    "inline_data": {
                        "mime_type": "image/png",
                        "data": screenshotUrl.split(',')[1]
                    }
                }
            ]
        }]
    };

    fetch(`${apiUrl}?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        if (data.candidates && data.candidates.length > 0) {
            const analysis = data.candidates[0].content.parts[0].text;
            chrome.tabs.sendMessage(tabId, { command: "DISPLAY_ANALYSIS", analysis: analysis });
        } else {
            throw new Error("Invalid response from Gemini API.");
        }
    })
    .catch(error => {
        console.error('Error:', error);
        chrome.tabs.sendMessage(tabId, { command: "DISPLAY_ANALYSIS", analysis: `Error: ${error.message}` });
    });
}
