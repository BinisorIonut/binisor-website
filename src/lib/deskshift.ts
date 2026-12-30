// Facts about DeskShift that several pages quote. Change them here only.

export const APP_STORE_ID = "6773494854";

// App Store Connect → App Analytics → Acquisition → Campaigns gives the provider
// token ("pt"). With it set, every store link carries a campaign name and App
// Analytics counts downloads per campaign. Empty: a plain link, no attribution.
const PROVIDER_TOKEN = "122940652";

/** The App Store link, one for every device, tagged with a campaign name. */
export function appStoreUrl(campaign = "website"): string {
  const base = `https://apps.apple.com/app/deskshift/id${APP_STORE_ID}`;
  if (!PROVIDER_TOKEN) return base;
  return `${base}?pt=${PROVIDER_TOKEN}&ct=${encodeURIComponent(campaign)}&mt=8`;
}

// The version that is live on the App Store, and the day it went live.
export const VERSION = "2.0.0";
// TODO on release day: the real date.
export const VERSION_DATE = "January 2027";

// The desktop widgets need a newer macOS than the app.
export const WIDGET_MIN_MACOS = "27";

// The minimum of the build that is live on the App Store.
export const MIN_MACOS = "15";
export const MIN_IOS = "26";
export const MIN_WATCHOS = "26";

// The languages the app speaks, English included.
export const LANGUAGES = 47;

// The three ways to Pro, in the app's order. The number is the same in dollars
// (US) and euros, and the App Store converts it for every other country. Keep
// it in step with App Store Connect.
export const PLANS = [
  { name: "Monthly", price: "3.99", per: "a month", note: "Renews every month until you cancel." },
  { name: "Yearly", price: "19.99", per: "a year", note: "Save 58% against twelve months." },
  { name: "Lifetime", price: "39.99", per: "once", note: "Yours for good. No renewal." },
];

// The same in one line, for the press kit and the answers.
export const PRO_PRICE = "$3.99 a month, $19.99 a year or $39.99 once (the same numbers in euros)";

export const SUPPORT_EMAIL = "deskshift@binisor.com";

// Required wherever a page names IDÅSEN.
export const DISCLAIMER =
  "DeskShift is an independent app. It is not affiliated with, endorsed by, or sponsored by IKEA or LINAK. IDÅSEN is a trademark of Inter IKEA Systems B.V.";
