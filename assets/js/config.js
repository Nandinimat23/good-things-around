/*
 * Good Things Around: site settings
 * ---------------------------------------------------------------
 * This is the only file you need to edit for site-wide settings.
 * See README.md ("Set up Google Analytics 4") for details.
 */
window.GTA_CONFIG = {
  // Google Analytics 4 Measurement ID, e.g. "G-AB12CD34EF".
  // Change to "G-XXXXXXXXXX" to switch analytics off completely.
  ga4MeasurementId: "G-LHW99RC810",

  // Google Signals adds age group and gender reports in GA4 (aggregated, only when Google has
  // enough data). It's off. Before turning it on, read "Demographics" in ANALYTICS.md, then
  // change this to true AND switch on Google signals in GA4 Admin > Data collection.
  enableGoogleSignals: false,

  // The brand Instagram handle, without the @. Used for every brand Instagram link on the site.
  instagramHandle: "goodthingsaround.co",

  // Nandini's personal Instagram handle, without the @ (shown on About, Contact and in the footer).
  personalInstagramHandle: "pm_on_move",

  // Public contact email. Leave empty ("") to hide the email option on the Contact page.
  contactEmail: "goodthingsaround.co@gmail.com",

  // Set to true to print analytics events in the browser console while testing.
  // You can also add ?debug_analytics=1 to any page URL.
  analyticsDebug: false
};
