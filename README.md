# Tampermonkey Scripts

A collection of custom userscripts designed to improve the browsing and video-watching experience.

These scripts extend website functionality, remove unwanted elements, improve player layouts, and add useful shortcuts.

## 📜 Scripts

### 1. Kinopoisk Dynamic Link

Adds a floating button to Kinopoisk movie and TV series pages, allowing you to quickly open the corresponding title on Kinokino.

**Features:**
- Automatically detects movie and TV series pages.
- Generates external links using the Kinopoisk title ID.
- Floating button with a clean, minimal design.
- Supports dynamic navigation without page reloads.
- Automatically updates the link when navigating between titles.
- Uses Shadow DOM to isolate its styles from the website.

**Supported website:** [Kinopoisk](https://www.kinopoisk.ru/)

[**⬇ Install Script**](https://raw.githubusercontent.com/rikka0612/tm_scripts/main/kinopoisk-dynamic-link.user.js)

---

### 2. Flicksbar Mirror Clean Fullscreen Player

Automatically detects Kinopoisk-based video player mirrors and cleans up their interface for a better viewing experience.

**Features:**
- Automatically detects supported Kinobox-based mirror pages.
- Removes unwanted advertisements and promotional elements.
- Removes Telegram banners and related interface elements.
- Expands the video player to fill the entire screen.
- Applies a clean, distraction-free layout.
- Remembers previously detected mirror domains using local storage.
- Automatically removes dynamically inserted unwanted elements.

**Supported pages:** Kinopoisk-based movie and TV series player mirrors.

[**⬇ Install Script**](https://raw.githubusercontent.com/rikka0612/tm_scripts/main/flicksbar-player-cleaner.user.js)

---

## 🚀 Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Choose a script from the list above.
3. Click the **Install Script** link.
4. Tampermonkey will open the installation page.
5. Click **Install** to add the script to your browser.

That's it! The script will run automatically on supported pages.

## 🔄 Updates

Scripts include automatic update URLs pointing to this repository.

Tampermonkey periodically checks for new versions and installs updates automatically according to your extension settings.

You can also manually check for updates in the Tampermonkey dashboard.

## 📁 Repository Structure

```text
tm_scripts/
├── README.md
├── kinopoisk-dynamic-link.user.js
└── flicksbar-player-cleaner.user.js
```

Each `.user.js` file is a standalone userscript and can be installed independently.

## ⚠️ Disclaimer

- These scripts are provided as-is, without any warranty.
- Website updates may break some functionality.
- External links lead to third-party websites that are not affiliated with this repository.
- Always review the source code before installing userscripts.

Use these scripts at your own risk.

## 📄 License

Unless otherwise specified, no license has been granted for redistribution or modification of these scripts. All rights remain with their respective author(s).
