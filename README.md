# Focus Assist

A Chrome extension that reduces short form content consumption by removing, blocking, and limiting it.

## Features

### YouTube

Remove shorts and shorts related items from the interface to prevent them from showing up as a distraction:

- Removes the **Shorts** entry from the navigation sidebar
- Removes Shorts shelves/carousels on the home page, search results, channel pages, and the related videos panel
- Removes regular looking video results that are actually Shorts (with or without the Shorts badge on the thumbnail)
- Removes the **Shorts** filter chip in search results
- Hides the **Shorts** tab on channel pages and adjusts the tab underline
- Redirects any `youtube.com/shorts/...` URL to the YouTube home page

### Twitter/X

Puts a cap on how much of the feed you can scroll through per session:

- A session starts with the first tweet counted and lasts **90 minutes**
- Once the session's limit (**15**) is exceeded, a blocker message shows when the feed unlocks and page scrolling is disabled
- While locked, the block applies across the whole site, including individual tweets and profiles
- When the session is over, refresh the page to clear the blocker. The next tweet counted starts a new session

What counts toward the limit:

- Only feed pages count: Home, Explore, Search, hashtags, Lists, Communities, Bookmarks, and Trending.
- Promoted tweets (ads) are ignored

### TikTok

Blocks `tiktok` entirely by replacing every page with a short "blocked" message.

## Installation

The extension isn't packaged for the Chrome Web Store as of this moment, so load it as an unpacked extension:

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome (or any Chromium based browser).
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the project folder (the one containing `manifest.json`).
5. Visit YouTube, Twitter/X or Tiktok as the extension runs automatically, with no configuration needed.

## Configuration

There's no settings UI by design as being able to change the limit provides an easy way to circumvent the limits set.

## Permissions

- `storage`: saves the tweet count and session start time locally in your browser. The extension doesn't send any data anywhere.
