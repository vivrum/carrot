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

    const systemPrompt = `
You are a professional Trading AI. Your task is to analyze the provided trading chart image and data.
Based on your analysis, you must return a structured JSON response with the following format:
{
  "decision": "Buy" | "Sell" | "Hold",
  "probability": "High" | "Medium" | "Low",
  "levels": {
    "entry": "PRICE_LEVEL",
    "stop_loss": "PRICE_LEVEL",
    "take_profit": "PRICE_LEVEL"
  },
  "reasoning": "A brief explanation for your decision."
}

Do not include any text outside of the JSON object.
`;

    const fullPrompt = `${systemPrompt}\n\nHere is the user's prompt and current data:\n${prompt}`;

    const requestBody = {
        "contents": [{
            "parts": [
                { "text": fullPrompt },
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
            let analysis = data.candidates[0].content.parts[0].text;
            // Clean up the response to extract only the JSON part
            analysis = analysis.replace(/```json/g, '').replace(/```/g, '').trim();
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
