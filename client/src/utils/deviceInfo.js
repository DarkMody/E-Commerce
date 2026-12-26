export function describeDevice(userAgent = "") {
  const s = String(userAgent);

  let browser = "Unknown browser";
  let icon = "fa-solid fa-globe";
  if (/Edg\//.test(s)) {
    browser = "Edge";
    icon = "fa-brands fa-edge";
  } else if (/OPR\/|Opera/.test(s)) {
    browser = "Opera";
    icon = "fa-brands fa-opera";
  } else if (/Firefox\/|FxiOS\//.test(s)) {
    browser = "Firefox";
    icon = "fa-brands fa-firefox-browser";
  } else if (/Chrome\/|CriOS\//.test(s)) {
    browser = "Chrome";
    icon = "fa-brands fa-chrome";
  } else if (/Safari\//.test(s)) {
    browser = "Safari";
    icon = "fa-brands fa-safari";
  }

  let os = "";
  if (/Windows/.test(s)) os = "Windows";
  else if (/Android/.test(s))
    os = "Android"; // before Linux: Android user agents also say Linux
  else if (/iPhone|iPad|iPod/.test(s))
    os = "iOS"; // before macOS: they also say "Mac OS X"
  else if (/Mac OS X|Macintosh/.test(s)) os = "macOS";
  else if (/CrOS/.test(s)) os = "ChromeOS";
  else if (/Linux/.test(s)) os = "Linux";

  let type = "Computer";
  if (/iPad|Tablet/.test(s) || (/Android/.test(s) && !/Mobile/.test(s)))
    type = "Tablet";
  else if (/Mobi|iPhone|iPod/.test(s)) type = "Phone";

  return {
    name: os ? `${browser} on ${os}` : browser,
    browser,
    os,
    type,
    icon,
  };
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS = [
  ["year", 31536000],
  ["month", 2592000],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

/** "5 minutes ago", "yesterday", "in 21 days", "just now" */
export function relativeTime(date) {
  const seconds = Math.round((new Date(date).getTime() - Date.now()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return "just now";
  for (const [unit, size] of UNITS) {
    if (abs >= size) return rtf.format(Math.trunc(seconds / size), unit);
  }
  return "just now";
}

/** "Dec 6, 2026, 3:10 PM" */
export const exactTime = (date) =>
  new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

/** true when the date is less than `days` days away */
export const isSoon = (date, days = 3) =>
  new Date(date).getTime() - Date.now() < days * 86400000;
