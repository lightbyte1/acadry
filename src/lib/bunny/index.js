const { signUrl } = require("./bunny-token");

const securityKey = process.env.BUNNY_TOKEN_SECURITY_KEY;
const url =
  "https://vz-b5297123-f52.b-cdn.net/afc790c1-9eb7-41a6-8467-5204e4f9590c/playlist.m3u8";
const expires = Math.floor(Date.now() / 1000) + 3600;
const ip = "";
const pathTokenEnabled = true;
const pathAllowedRoute = "/afc790c1-9eb7-41a6-8467-5204e4f9590c/";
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
