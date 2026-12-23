// twitter.js

let lastRan = Date.now();
const LIMIT = 500;
let timeoutID;
let numTweets = 0;
const MAX_TWEETS = 15;
const LOCK_DURATION = 1000 * 60 * 90; // How long a session lasts in ms
const seenTweetIds = new Set();
// Feed pages where tweets count towards the limit (the page itself or any subpath)
const COUNTED_PATHS = ['/home', '/explore', '/search', '/hashtag', '/i/lists', '/i/communities', '/i/bookmarks', '/i/trending'];

// Function to process or count tweets
async function handleTwitterFeed(node) {

    // Read the shared session so every tab stays in sync
    let { tweetCount = 0, sessionStart } = await chrome.storage.local.get(["tweetCount", "sessionStart"]);
    numTweets = tweetCount;

    console.log(numTweets);

    const overlayShown = document.getElementById("focus-assist-overlay");
    const sessionExpired = isSessionExpired(sessionStart);

    // If reached max tweets, keep the feed locked until the session is over
    if (numTweets > MAX_TWEETS && (overlayShown || !sessionExpired)) {
        lockFeed(sessionStart + LOCK_DURATION);
        return;
    }

    // The old session is over, so the next tweet found will be tweet number 1 of a new one
    if (sessionExpired) {
        numTweets = 0;
    }

    // If the user is not on a feed page like the home page then there shouldnt be a limit
    if (!isCountedPage()) {
        return;
    }

    const tweets = document.querySelectorAll('article[data-testid="tweet"]');
    let tweetsFound = false;

    for (const tweet of tweets) {

        // Check to see if it is an ad which should not count towards the count and shouldnt leave the processed tag
        if (isPromotedTweet(tweet)) {
            continue;
        }

        // Obtain the tweet id
        const id = getTweetId(tweet);

        // Check if we've already processed this specific tweet element
        if (id) {
            if (!seenTweetIds.has(id)) {
                seenTweetIds.add(id);
                if (!tweetsFound) {
                    tweetsFound = true;
                    sessionStart = await countTweet(sessionStart);
                }
            }
        } else {
            // Fallback for tweets where an ID cant be found
            if (!tweet.dataset.focusAssistProcessed) {
                tweet.dataset.focusAssistProcessed = "true";
                if (!tweetsFound) {
                    tweetsFound = true;
                    sessionStart = await countTweet(sessionStart);
                }
            }
        }
    }

    // Once the limit is exceeded, lock the feed
    if (numTweets > MAX_TWEETS) {
        lockFeed(sessionStart + LOCK_DURATION);
    }
}

// Count a tweet and starts a new session if it is tweet number 1. Also returns the session's start time
async function countTweet(sessionStart) {
    numTweets++;
    if (numTweets === 1) {
        sessionStart = Date.now();
    }
    await chrome.storage.local.set({ tweetCount: numTweets, sessionStart });
    return sessionStart;
}

// A session lasts for LOCK_DURATION starting on the first tweet
function isSessionExpired(sessionStart) {
    if (!sessionStart) {
        return true;
    }
    const elapsed = Date.now() - sessionStart;
    // A negative time means the system clock was moved back, so the start time cant be trusted
    return elapsed < 0 || elapsed >= LOCK_DURATION;
}

// Check if the current page is a feed that counts towards the limit
function isCountedPage() {
    const path = window.location.pathname;
    // Match the exact path or a subpath
    return COUNTED_PATHS.some(p => path === p || path.startsWith(p + '/'));
}

// Detect promoted / ad tweets so they are excluded from counting entirely
function isPromotedTweet(tweet) {

    if (tweet.closest('[data-testid="placementTracking"]')) {
        return true;
    }
 
    return false;
}

// Obtain the tweet Id from the tweet
function getTweetId(tweet) {
    // Find the tweets time and the parent element should be the targeted element that contains the anchor element that has the id
    const timeEl = tweet.querySelector('time');
    const anchor = timeEl ? timeEl.closest('a[href*="/status/"]') : null;
    if (anchor) {
        const match = anchor.getAttribute('href')?.match(/\/status\/(\d+)/);
        if (match) return match[1];
    }
    return null;
}


// Find the scrollable timeline container and replace it with a static blocker
function lockFeed(unlockTime) {

    // If the overlay is already present do nothing
    if (document.getElementById("focus-assist-overlay")) {
        // Reapply the scroll backstop in case an SPA nav reset it
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        return;
    }
    
    // Try to find the primary collumn region Twitter scrolls/populates
    const container =
        document.querySelector('div[data-testid="primaryColumn"]');

    if (container) {
       // Make sure the overlay positions relative to this container
        if (getComputedStyle(container).position === "static") {
            container.style.position = "relative";
        }
        container.prepend(buildBlockerOverlay(unlockTime));
    }

    // Backstop: prevent page scroll so the user can't trigger anything else nearby
    document.documentElement.style.overflow = "hidden";
    // Body may not exist yet when the initial run happens at document_start
    if (document.body) {
        document.body.style.overflow = "hidden";
    }
}

function buildBlockerOverlay(unlockTime) {
    const overlay = document.createElement("div");
    overlay.id = "focus-assist-overlay";
    overlay.style.position = "absolute";
    overlay.style.inset = "0";
    overlay.style.zIndex = "2147483647";
    overlay.style.background = "#ffffff";
    overlay.style.display = "flex";
    overlay.style.alignItems = "flex-start";
    overlay.style.justifyContent = "center";
    overlay.style.paddingTop = "80px";
    overlay.style.paddingLeft = "20px";
    overlay.style.paddingRight = "20px";
    overlay.style.textAlign = "center";
    overlay.style.fontSize = "20px";
    overlay.style.fontWeight = "bold";
    overlay.style.color = "#536471";
    const unlockAt = new Date(unlockTime).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    overlay.innerText = `You've reached your Focus Assist limit of ${MAX_TWEETS} allowed tweets until ${unlockAt}.`;
    return overlay;
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {        
            throttledExecution(mutation.addedNodes[0]);
            break;
        }
    }
});

// Same throttling pattern as in youtube.js
// Will wait to run again for 500ms
function throttledExecution(node) {
    const now = Date.now();
    if (now - lastRan > LIMIT) {
        lastRan = now;
        handleTwitterFeed(node);
    } else {
        clearTimeout(timeoutID);
        timeoutID = setTimeout(() => {
            lastRan = Date.now();
            handleTwitterFeed(node);
        }, LIMIT - (now - lastRan));
    }
}

// Start observing the body
observer.observe(document, {
    childList: true,
    subtree: true,
});

// Initial run on load
handleTwitterFeed();