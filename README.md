# FocusFlow Chrome Extension

FocusFlow is an intelligent, AI-powered Chrome extension designed to keep you on track and boost your productivity. By defining a daily "Focus Topic," FocusFlow monitors your web browsing and uses AI to determine if the websites you visit are relevant to your goals. If you stray off-path, FocusFlow gently reminds you to stay focused, while giving you powerful insights into how you spend your time online.

## Features

- **🎯 Focus Mode:** Set a daily "Focus Topic" (e.g., "Studying Machine Learning" or "React Development") to let the extension know what you should be working on.
- **🤖 AI-Powered Relevance Checking:** Uses Google's Gemini AI to analyze the title and URL of the tabs you visit, determining whether they align with your focus topic.
- **🛑 Smart Interventions:** If a site is deemed non-relevant, an interactive overlay will remind you to stay focused, offering a choice to return to work or continue anyway.
- **📊 Productivity Dashboard:** The popup interface gives you a clear breakdown of your session:
  - Total browsing time.
  - Top 5 websites visited.
  - A visual pie chart separating "Productive" vs. "Distracting" time.
- **⚙️ Seamless Background Tracking:** Automatically handles Single Page Applications (SPAs) and YouTube videos with a custom URL normalizer to ensure precise tracking.

## Installation

1. Clone or download this repository to your local machine.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **"Developer mode"** in the top right corner.
4. Click on **"Load unpacked"** and select the folder containing this extension.
5. Pin the FocusFlow extension to your toolbar for easy access.

## How to Use

1. Click the FocusFlow icon in your Chrome toolbar.
2. Enter your "Focus area" for the day (e.g., "Exam prep") and click **Focus**.
3. Start browsing normally.
4. If you visit a website unrelated to your focus topic, FocusFlow will present a warning screen.
5. Click the extension icon again to view your productivity analytics, clear your data, or reset your focus topic.

## Project Structure

- `manifest.json`: Configuration for the Chrome Extension (Manifest V3).
- `background.js`: Service worker handling tab tracking, time measurement, and API calls.
- `content.js`: Injected script to handle SPA navigation and display the focus intervention overlays.
- `popup.html`, `popup.css`, `popup.js`: The UI and logic for the extension's popup dashboard.
- `utils/`: Helper functions including `AI_integ.js` (for calling the Gemini API) and `common.js` (for URL normalization).

## Notes & Future Enhancements

- **API Key Security:** Currently, the Gemini API key is stored directly in the `AI_integ.js` file. For production, it's highly recommended to handle API calls through a secure backend server to avoid exposing the key.
- **Performance:** Caching AI responses reduces unnecessary API calls, but could be further optimized with robust local storage management.

## License

MIT License
