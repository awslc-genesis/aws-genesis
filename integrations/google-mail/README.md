# Message Us through Genesis Gmail

The Contact form posts to `/api/contact`. The server checks the fields and
rate limits, then signs a timestamped request. [Contact.gs](Contact.gs) verifies
it and uses Google MailApp to send plain text to the fixed club inbox. The
visitor's address is used for replies. No mail credentials are sent to the browser.

## Setup

1. Use a dedicated Apps Script project owned by the club. Keep editor access
   limited because editors can read Script Properties. Copy in `Contact.gs`.
2. Generate a random 32-byte secret, encoded as hex. Save the same value as
   `CONTACT_SCRIPT_SECRET` in Script Properties and in the server environment.
   Use an ignored `.env.local` for development and a private Vercel environment
   variable for deployment. Never prefix either setting with `VITE_`.
3. Deploy as a web app executing as the club account. Review the send-only
   permission. The server calls it without a Google login, so the deployment
   must allow **Anyone**. A public endpoint can consume execution quota even
   for invalid calls. Monitor Google quotas and keep the script signature check.
4. Set `CONTACT_SCRIPT_URL` to the deployment's canonical
   `https://script.google.com/macros/s/.../exec` URL in the same environments.
   Restart Vite for local changes. Configure Vercel before releasing the website.
   Existing Resend variables have no effect on this version.
5. For updates, edit the existing deployment and choose a new version so the
   URL stays stable. Keep `INBOX` aligned with [the club address](../../src/config/contact.js).

## Checks

Run `npm test` for offline coverage. Live submissions send real email. For
an approved check, use one labeled dummy message, then confirm it arrived in
the club mailbox. A successful response means MailApp accepted the message.
If the browser times out, check the mailbox and the script's execution history
before retrying. The handler rejects stale signatures, uses a short-lived
replay cache, and never accepts a recipient from the visitor.
