export const getCurrentTabUrl = async (): Promise<string | null> => {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.url) {
        resolve(tabs[0].url);
      } else {
        resolve(null);
      }
    });
  });
};