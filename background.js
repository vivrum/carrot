chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.command === "ANALYZE_CHART") {
        console.log("Received ANALYZE_CHART command from content script.");
        // Placeholder for future Gemini API call
    }
});
