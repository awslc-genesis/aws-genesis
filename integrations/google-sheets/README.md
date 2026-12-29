# Join form → Google Sheets

The Join page (`/join`) sends each application to a small Google Apps Script,
which adds it as a row in a Google Sheet. The sheet itself can stay private.

## Set it up (once)

1. Create a Google Sheet with the account that should own the applications.
2. In the sheet, open **Extensions → Apps Script**. Replace everything in
   `Code.gs` with the contents of [Code.gs](Code.gs) and save. Run
   `setupAndTest` in the editor as described below.
3. Choose **Deploy → New deployment**, then the gear icon → **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Press **Deploy**, allow access when Google asks, and copy the **Web app URL**
   (it ends in `/exec`).
5. Give the website that URL:
   - On your computer: copy `.env.example` to `.env.local`, paste the URL, and
     restart `npm run dev`.
   - On Vercel: **Project → Settings → Environment Variables**, add
     `VITE_JOIN_SHEET_URL`, then redeploy.
6. Verify a labeled test application from the website after deployment.
   Exclude test submissions when counting members.

## Binding and testing the two scripts

Run `setupAndTest` once in each bound editor, including when upgrading an
older installation. Review Google's authorization prompt before continuing.
The function saves its parent spreadsheet ID as the script property
`SPREADSHEET_ID`. The web handler opens that ID because
[bound script methods](https://developers.google.com/apps-script/guides/bound#special_methods)
such as `getActiveSpreadsheet()` are unavailable in a web app.
Never put this ID in a submitted form or a client environment variable.

Each run appends one **GENESIS SETUP TEST** row. Membership uses
`Applications` and events use `setup-test`. The event test runs inside
the editor and leaves the public event list unchanged. Check the execution log
and the row in the correct workbook. If the stored ID differs from the
parent ID, verify the project and its Script Properties before retrying.
For a setup without test data, set the property manually in Project Settings.

An editor test verifies the write path. HTTP access to the deployed web app
and the website environment still require separate verification. Keep response
sheets restricted to authorized staff before collecting personal information.

## Changing it later

After editing the script, use **Deploy → Manage deployments → Edit → Version:
New version → Deploy**. This keeps the same URL; a new deployment would not.

The website build does not update Apps Script. Copy changes to the bound
script and deploy a new version at the existing URL. Keep year options in
`Code.gs` and `src/features/join/fields.js` in sync.

### Opening and closing recruitment

General membership (`N/A (Member only)`) stays open by default. Finance,
Operations, Creatives, Tech Team and Relations all start closed.

1. To open a department, remove its exact name from `CLOSED_DEPARTMENTS`
   in `Code.gs` and update the script deployment. Then set that department's
   `recruiting` flag to `true` in `src/features/team/data/departments.js`
   and publish the website update.
2. To close it, add its name back to `CLOSED_DEPARTMENTS` and deploy the
   script update. Set `recruiting` to `false` and publish the website update.
   The script also checks submissions from older copies of the form.

Keep `DEPARTMENTS` in `Code.gs` as the list of all recognized choices,
including closed departments. Update that list when adding or renaming a team.

## Optional Google Form for general membership

The website and Google Form can share the existing membership workbook.
The website writes directly to `Applications`. Forms keeps each original
response in a separate tab. An optional trigger copies each valid new
submission into `Applications` so officers can count members in one place.

**Check sharing first.** Anyone who can view this workbook can read both
tabs, including email addresses and profile links. Share the respondent
link to the form only. Update the notice in `src/pages/Join/Join.jsx` if
the workbook’s access changes.

Create six required questions with these exact titles. The order can change.

| Question | Google Forms setting |
| --- | --- |
| Name | Short answer, up to 100 characters |
| College | Short answer, up to 120 characters |
| Year | Multiple choice with `1st Year`, `2nd Year`, `3rd Year`, `4th Year`, `5th Year` |
| Email | Short answer with email validation, up to 150 characters |
| Facebook link | Short answer, up to 250 characters. Example `facebook.com/yourname` |
| Reason to join | Paragraph, up to 2,000 characters |

Use either the **Email** question or Forms’ built-in email collection
with the column **Email Address**. Using both makes the import ambiguous.
Forms supplies the timestamp. The trigger sets Department to
`N/A (Member only)`. Leave department recruitment to the website.

1. As a workbook editor, link the form’s responses to the existing membership
   spreadsheet. Rename **only the newly created response tab** to
   `Membership responses`. Keep its timestamp in column A and the existing
   `Applications` headers intact.
2. In that spreadsheet’s Apps Script project, keep [Code.gs](Code.gs) and
   its existing `SPREADSHEET_ID`. Add [MembershipForm.gs](MembershipForm.gs)
   as a second file and save. The web app URL can stay the same.
3. Have one editor add one trigger under **Triggers → Add Trigger**.
   Select `importMembershipResponse`, **Head**, **From spreadsheet** and
   **On form submit**. Review and authorize the trigger. Running the function
   directly in the editor will fail because it needs a submission event.
4. Use one labeled dummy response to check setup. Confirm the same timestamp
   and one member-only record in `Applications`. Exclude test entries from
   counts. The trigger handles new responses only.

The trigger checks the workbook binding, question names and membership
rules before writing. Repeated deliveries with the same timestamp and email
are ignored. Separate website and Google Form submissions can have different
timestamps, so ask members to use one channel and check for repeated emails
when counting unique members. Review failed imports in **Executions** and
the source tab. A Forms receipt confirms the original response only.

Run `node --test tests/membership-form.test.mjs` for offline mapping tests.

# Event registrations → Google Sheets

Event pages (`/events/<slug>`) that take registrations send each one to a
second Apps Script, [Registrations.gs](Registrations.gs). Each event gets its
own tab, named after its slug, and every question becomes a column. Only
events with `registration: true` in `src/features/events/data/events.js` (and
no `registerUrl` pointing to an outside form) send anything here.

## Set it up (once)

1. Create a **separate** Google Sheet for registrations (a script can only
   have one `doPost`, so it can't share the Join sheet's script).
2. **Extensions → Apps Script**, replace `Code.gs` with the contents of
   [Registrations.gs](Registrations.gs), save and run `setupAndTest`.
3. **Deploy → New deployment → Web app**, Execute as **Me**, access
   **Anyone**. Copy the Web app URL.
4. Set `VITE_EVENTS_SHEET_URL` to that URL in `.env.local` (restart
   `npm run dev`) and in Vercel's Environment Variables (then redeploy).
5. When an approved event is open, verify a labeled test registration on
   its own tab. While sign-ups are closed, use the editor test above.

## Adding an event or changing its questions

Edit `src/features/events/data/events.js` (and
`forms.js` for new kinds of forms). New questions become new columns in that
event's tab automatically. Every form needs at least one email question (or
an email in the members list), which is used to limit repeat sign-ups.

To stop an event accepting registrations even from an old copy of the site,
add its slug to `CLOSED` in the script and deploy a new version.

### Registration safeguards

The two `VITE_*` URLs are visible to visitors. Use separate, dedicated sheets
with restricted sharing. Set `ALLOWED_EVENTS`
in `Registrations.gs` to the exact slugs that can receive submissions and
deploy a new script version. For example, `['your-event-slug']` permits
only that event. An empty list closes all registration. The `CLOSED` list
always takes priority. The offline tests compare this list with the site.

- Give each question a unique label. Avoid `Submitted`, line breaks and
  labels starting with `=`, `+`, `-`, `@` or an apostrophe. Include the contact
  email in the submitted answers.
- Registrations accept up to 120 answers per submission, 160 columns per tab
  and 100 tabs per spreadsheet including any default tab. Requests have a
  64 KiB limit for registration and 16 KiB for membership.
- Both scripts use temporary caches to slow repeated submissions and avoid
  adding duplicate rows on retry. A cache entry can expire early.

Run `node --test tests/form-endpoints.test.mjs` from the repository root
to exercise the local handlers with in-memory sheets and a simulated email
provider. These tests make no live submissions.
