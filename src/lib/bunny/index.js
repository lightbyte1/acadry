const { signUrl } = require("./bunny-token");

const securityKey = process.env.BUNNY_TOKEN_SECURITY_KEY;
const url =
  "https://vz-605acdb3-4e9.b-cdn.net/eea45f3c-7e27-4938-9520-a1d93fdb5e2a/playlist.m3u8";
const expires = Math.floor(Date.now() / 1000) + 3600;
const ip = "";
const pathTokenEnabled = true;
const pathAllowedRoute = "/eea45f3c-7e27-4938-9520-a1d93fdb5e2a/";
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
