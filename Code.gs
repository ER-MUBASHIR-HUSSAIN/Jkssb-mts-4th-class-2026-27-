const FEEDBACK_TO = "er.mubashir.2028@gmail.com";

function doPost(e) {
  const p = (e && e.parameter) || {};
  const name = String(p.name || "").trim();
  const email = String(p.email || "").trim();
  const message = String(p.message || "").trim();
  const honeypot = String(p.website || "").trim();
  const startedAt = Number(p.formStartedAt || 0);

  // Quietly reject bots that fill the hidden field or submit implausibly fast.
  if (honeypot || !startedAt || Date.now() - startedAt < 2500) {
    return HtmlService.createHtmlOutput("Submission rejected.");
  }
  if (!name || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120 || !message || message.length > 2000) {
    return HtmlService.createHtmlOutput("Please check the form fields and try again.");
  }

  // Rate limit repeated submissions from the same email address.
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email.toLowerCase());
  const key = "feedback_" + digest.map(b => (b + 256).toString(16).slice(-2)).join("");
  const cache = CacheService.getScriptCache();
  if (cache.get(key)) return HtmlService.createHtmlOutput("Please wait before sending another message.");
  cache.put(key, "1", 90);

  MailApp.sendEmail({
    to: FEEDBACK_TO,
    subject: "New JKSSB MTS Website Feedback",
    body: "New feedback received\n\nName: " + name + "\nEmail: " + email + "\n\nMessage:\n" + message,
    replyTo: email,
    name: "JKSSB MTS Feedback Form"
  });
  return HtmlService.createHtmlOutput("Thank you. Your feedback has been submitted.");
}
