// test-token.js
const crypto = require("crypto");

const securityKey = "PASTE_YOUR_BUNNY_TOKEN_SECURITY_KEY_HERE";
const videoId = "afc790c1-9eb7-41a6-8467-5204e4f9590c"; // from your test URL
const libraryId = "687562";

const expires = Math.floor(Date.now() / 1000) + 600; // valid for 10 minutes

const token = crypto
  .createHash("sha256")
  .update(`${securityKey}${videoId}${expires}`)
  .digest("hex");

const cdnHostname = "PASTE_YOUR_BUNNY_CDN_HOSTNAME_HERE"; // e.g. vz-xxxxxxx.b-cdn.net

console.log("Direct HLS manifest URL (for hls.js):");
console.log(
  `https://${cdnHostname}/${videoId}/playlist.m3u8?token=${token}&expires=${expires}`
);

console.log("\nEmbed player URL (for browser testing):");
console.log(
  `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?token=${token}&expires=${expires}`
);
