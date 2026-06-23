const crypto = require("crypto");

const securityKey = "d1e49450-847f-4890-addb-a84455e42302";
const videoPath = "/afc790c1-9eb7-41a6-8467-5204e4f9590c";
const expires = Math.floor(Date.now() / 1000) + 600;

const hashableBase = `${securityKey}${videoPath}${expires}`;
let token = crypto.createHash("sha256").update(hashableBase).digest("base64");
// token = token.replace(/\n/g, "").replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");

const cdnHostname = "vz-b5297123-f52.b-cdn.net";

// DIRECTORY format: token goes in the path, not the query string
const url = `https://${cdnHostname}/bcdn_token=${token}&expires=${expires}${videoPath}`;

console.log("Directory-token URL:", url);
