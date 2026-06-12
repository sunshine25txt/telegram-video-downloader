/**
 * Background service worker for Telegram Media Downloader
 * Handles extension lifecycle events and background tasks
 */

// Listen for extension installation/updates
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("[Telegram Media Downloader] Extension installed");
    // Optional: Open onboarding page
    // chrome.tabs.create({ url: 'chrome-extension://' + chrome.runtime.id + '/onboarding.html' });
  } else if (details.reason === "update") {
    console.log("[Telegram Media Downloader] Extension updated");
  }
});

// Listen for extension startup
chrome.runtime.onStartup.addListener(() => {
  console.log("[Telegram Media Downloader] Extension started");
});
