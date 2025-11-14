document.getElementById('analyse').addEventListener('click', () => {
    const prompt = document.getElementById('prompt').value;
    const resultsContainer = document.getElementById('results');

    resultsContainer.innerHTML = 'Analysing...';

    chrome.tabs.captureVisibleTab(null, { format: 'png' }, (screenshotUrl) => {
        // For now, we'll just display the screenshot and the prompt.
        // In a real implementation, you would send this to the Gemini API.
        resultsContainer.innerHTML = `<img src="${screenshotUrl}" width="100%" />`;
        resultsContainer.innerHTML += `<p>${prompt}</p>`;

        // Placeholder for Gemini API call
        // sendToGemini(prompt, screenshotUrl);
    });
});

// function sendToGemini(prompt, screenshotUrl) {
//     const apiKey = 'YOUR_GEMINI_API_KEY';
//     const apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent';

//     // Implementation of the API call would go here.
//     // This would involve creating a request body with the prompt and the image data,
//     // and then using fetch() to send the request to the Gemini API.
// }
