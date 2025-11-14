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

function drawAnalysisOverlay(analysisData) {
    const bgColor = analysisData.decision === 'Buy' ? 'bg-green-100' : 'bg-red-100';
    const textColor = analysisData.decision === 'Buy' ? 'text-green-800' : 'text-red-800';

    const overlay = document.createElement('div');
    overlay.className = `fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-6 rounded-lg shadow-xl ${bgColor} ${textColor}`;

    overlay.innerHTML = `
        <button id="close-overlay" class="absolute top-2 right-2 text-gray-500 hover:text-gray-800">&times;</button>
        <h3 class="text-2xl font-bold mb-4">${analysisData.decision} (${analysisData.probability})</h3>
        <div class="grid grid-cols-2 gap-4">
            <div><strong>Entry:</strong> ${analysisData.levels.entry}</div>
            <div><strong>Stop Loss:</strong> ${analysisData.levels.stop_loss}</div>
            <div><strong>Take Profit:</strong> ${analysisData.levels.take_profit}</div>
        </div>
        <p class="mt-4"><strong>Reasoning:</strong> ${analysisData.reasoning}</p>
    `;
    document.body.appendChild(overlay);

    document.getElementById('close-overlay').addEventListener('click', () => {
        overlay.remove();
    });
}

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.command === "DISPLAY_ANALYSIS") {
        const resultsContainer = document.getElementById('analysis-results');
        resultsContainer.innerText = ''; // Clear previous results
        try {
            const analysisData = JSON.parse(request.analysis);
            drawAnalysisOverlay(analysisData);
        } catch (error) {
            resultsContainer.innerText = `Error parsing analysis: ${error}\n\nReceived: ${request.analysis}`;
        }
    }
});
