const button = document.getElementById("activate");
const status = document.getElementById("status");

button.addEventListener("click", async () => {
  button.disabled = true;
  status.textContent = "Checking this tab…";
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!tab?.id || !tab.url || !/^https?:\/\//i.test(tab.url)) {
      throw new Error("This page cannot be injected into. Open a regular http(s) game page.");
    }
    await chrome.scripting.executeScript({
      target: {tabId: tab.id},
      world: "MAIN",
      files: ["dinohack.js"]
    });
    status.textContent = "Injection requested. Check the game tab for DinoHack.";
  } catch (error) {
    status.textContent = error?.message || "Could not activate DinoHack on this tab.";
  } finally {
    button.disabled = false;
  }
});
