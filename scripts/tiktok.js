// tiktok.js

// Build a new page containing only the blocked message
const page = document.createElement("html");
const head = document.createElement("head");
const body = document.createElement("body");
page.append(head, body);

body.style.margin = "0";
body.style.height = "100vh";
body.style.display = "flex";
body.style.alignItems = "center";
body.style.justifyContent = "center";
body.style.background = "#ffffff";
body.style.fontFamily = "sans-serif";
body.style.fontSize = "20px";
body.style.fontWeight = "bold";
body.style.color = "#536471";
body.textContent = "Focus Assist has blocked TikTok.";

// Swap out TikTok's entire page. The rest of TikTok loads into the old page,
document.documentElement.replaceWith(page);
document.title = "TikTok blocked";
