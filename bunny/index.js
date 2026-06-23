// index.js
const { signUrl } = require("./tokenize");

const securityKey = "d1e49450-847f-4890-addb-a84455e42302";
const url =
  "https://vz-b5297123-f52.b-cdn.net/f6a29610-01a4-416e-9f2a-fa46051e418d/playlist.m3u8";
const expires = Math.floor(Date.now() / 1000) + 3600;
const ip = "";
const pathTokenEnabled = true;
const pathAllowedRoute = "/f6a29610-01a4-416e-9f2a-fa46051e418d/";
const countriesAllowed = "";
const countriesBlocked = "";

console.log(
  signUrl(
    url,
    securityKey,
    expires,
    ip,
    pathTokenEnabled,
    pathAllowedRoute,
    countriesAllowed,
    countriesBlocked
  )
);
