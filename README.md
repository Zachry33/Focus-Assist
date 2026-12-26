# Focus Assist

A Chrome extension that reduces short form content consumption by removing, blocking, and limiting it.

## Features

### YouTube

Strips Shorts from the interface so they never show up as a distraction:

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

## Permissions

- `storage`: saves the tweet count and session start time locally in your browser. The extension doesn't send any data anywhere.
