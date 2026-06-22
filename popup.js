document.getElementById('scrapeBtn').addEventListener('click', async () => {
  const outputElement = document.getElementById('output');
  const container = document.getElementById('resultContainer');
  
  outputElement.textContent = "Checking page elements...";
  container.style.display = "block";

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab || !tab.url.includes("linkedin.com")) {
    outputElement.textContent = "Error: Please navigate to a LinkedIn page first.";
    return;
  }

  chrome.tabs.sendMessage(tab.id, { action: "get_scraped_data" }, (response) => {
    // ✅ Added strict check to make sure response actually exists
    if (chrome.runtime.lastError || !response) {
      outputElement.textContent = "Error: Unable to reach content script. Try refreshing the LinkedIn page.";
      console.error("Messaging Error:", chrome.runtime.lastError);
      return;
    }

    outputElement.textContent = response.data;
  });
});