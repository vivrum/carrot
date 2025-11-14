// Inject Tailwind CSS
const tailwindScript = document.createElement('script');
tailwindScript.src = 'https://cdn.tailwindcss.com';
document.head.appendChild(tailwindScript);

// Create and inject the UI panel
const panel = document.createElement('div');
panel.className = 'fixed top-0 right-0 h-full w-80 bg-white shadow-lg p-4';
panel.innerHTML = `
    <h2 class="text-lg font-bold mb-4">Trading Analysis</h2>
    <textarea id="prompt-textarea" class="w-full h-24 p-2 border rounded mb-2" placeholder="Enter your prompt..."></textarea>
    <div id="analysis-results" class="mb-4"></div>
    <button id="analyse-button" class="bg-blue-500 text-white px-4 py-2 rounded mb-2">Analyse</button>
    <div class="flex">
        <button id="buy-button" class="bg-green-500 text-white px-4 py-2 rounded mr-2">Buy</button>
        <button id="sell-button" class="bg-red-500 text-white px-4 py-2 rounded">Sell</button>
    </div>
`;
document.body.appendChild(panel);

function scrapeTradingData() {
    // This is a placeholder. In a real scenario, you would use DOM selectors
    // to find the actual data on the page.
    return {
        price: "150.75",
        macd: "0.5",
        rsi: "65",
        vwap: "150.50"
    };
}

// Add event listener to the "Analyse" button
document.getElementById('analyse-button').addEventListener('click', () => {
    const userPrompt = document.getElementById('prompt-textarea').value;
    const tradingData = scrapeTradingData();
    const combinedPrompt = `
        User prompt: ${userPrompt}

        Current trading data:
        Price: ${tradingData.price}
        MACD: ${tradingData.macd}
        RSI: ${tradingData.rsi}
        VWAP: ${tradingData.vwap}
    `;
    chrome.runtime.sendMessage({ command: "ANALYZE_CHART", prompt: combinedPrompt });
});

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.command === "DISPLAY_ANALYSIS") {
        document.getElementById('analysis-results').innerText = request.analysis;
    }
});
