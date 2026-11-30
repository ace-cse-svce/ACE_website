/**
 * VentureX registrations → Google Sheet
 * -------------------------------------------------------------
 * SETUP (one time)
 *  1. Create a Google Sheet called "VentureX Registrations" (use the club's Google account).
 *  2. Extensions → Apps Script → delete the sample code → paste this whole file → Save.
 *  3. Run the function `setup` once (▶ Run). Approve the permissions it asks for.
 *  4. Deploy → New deployment → ⚙ Select type: Web app
 *       Description:     VentureX registration
 *       Execute as:      Me
 *       Who has access:  Anyone
 *     → Deploy → copy the Web app URL (ends with /exec).
 *  5. Put the URL in the website:
 *       .env.local                        VITE_VENTUREX_SCRIPT_URL=https://script.google.com/macros/s/XXXX/exec
 *       Vercel → Settings → Env Variables VITE_VENTUREX_SCRIPT_URL (Production + Preview) → redeploy
 *
 * EDITING LATER
 *  Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy.
 *  (Keeps the SAME /exec URL. Creating a *new deployment* gives a NEW URL.)
 *
 * TESTING
 *  Open the /exec URL in a browser → you should see {"ok":true,"registered":0,"max":25}
 *  To clear test rows: delete them in the sheet (keep the header row).
 * -------------------------------------------------------------
 */

const CONFIG = {
  MAX_TEAMS: 25,
  SHEET_NAME: "Registrations",
  // Registrations close at this moment (IST). Keep in sync with EVENT.startsAt in data.ts.
  CLOSES_AT: new Date("2026-12-03T09:00:00+05:30"),
  // true = email both members a confirmation (uses the club account's Gmail quota)
  SEND_CONFIRMATION: false,
  EVENT_NAME: "VentureX",
  EVENT_WHEN: "3 December 2026, 9 AM – 12 PM",
  EVENT_WHERE: "AT-Hall & CSLAB 01",
};

const HEADERS = [
  "Slot", "Timestamp", "Team Name",
  "Member 1 Name", "Member 1 Email", "Member 1 Dept & Sec", "Member 1 Reg No",
  "Member 2 Name", "Member 2 Email", "Member 2 Dept & Sec", "Member 2 Reg No",
];
const FIELDS = ["teamName", "m1Name", "m1Email", "m1DeptSec", "m1RegNo", "m2Name", "m2Email", "m2DeptSec", "m2RegNo"];
const MAX_LEN = { teamName: 40, m1Name: 60, m2Name: 60, m1Email: 120, m2Email: 120, m1DeptSec: 20, m2DeptSec: 20, m1RegNo: 20, m2RegNo: 20 };
const EMAIL_RE = /^2026[a-z]{2}\d{4}@svce\.ac\.in$/; // e.g. 2026cs0182@svce.ac.in
const REGNO_RE = /^2026[A-Z]{2}\d{4}$/; // e.g. 2026CS0182

/* ---------- helpers ---------- */
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#D9A43B");
  }
  return sh;
}

function countTeams_(sh) {
  return Math.max(0, sh.getLastRow() - 1);
}

/** Stops spreadsheet formula injection (values starting with = + - @). */
function safe_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

/** Validates + normalises the payload. Returns { data } or { error }. */
function clean_(raw) {
  const out = {};
  for (const f of FIELDS) {
    let v = String((raw && raw[f]) || "").trim().replace(/\s+/g, " ");
    if (!v) return { error: "Please fill in every field." };
    if (v.length > MAX_LEN[f]) return { error: "One of the fields is too long." };
    if (f.endsWith("Email")) {
      v = v.toLowerCase();
      if (!EMAIL_RE.test(v)) return { error: "College email must be like 2026xxxxxx@svce.ac.in." };
    }
    if (f.endsWith("RegNo")) {
      v = v.toUpperCase();
      if (!REGNO_RE.test(v)) return { error: "Reg No must be like 2026AAXXXX (AA = dept, XXXX = 4 digits)." };
    }
    out[f] = v;
  }
  if (out.m1RegNo === out.m2RegNo) return { error: "Both members can't have the same register number." };
  if (out.m1Email === out.m2Email) return { error: "Both members can't use the same email." };
  return { data: out };
}

/* ---------- endpoints ---------- */

/** GET → slot count, used for the "X of 25 slots left" line. */
function doGet() {
  const sh = getSheet_();
  return json_({ ok: true, registered: countTeams_(sh), max: CONFIG.MAX_TEAMS, closed: new Date() >= CONFIG.CLOSES_AT });
}

/** POST → register a team. Body is JSON sent as text/plain. */
function doPost(e) {
  let raw;
  try {
    raw = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return json_({ ok: false, message: "Invalid request." });
  }

  // honeypot: bots fill hidden fields → pretend success, store nothing
  if (raw.website) return json_({ ok: true, message: "Team registered!" });

  if (new Date() >= CONFIG.CLOSES_AT) return json_({ ok: false, message: "Registrations are closed." });

  const checked = clean_(raw);
  if (checked.error) return json_({ ok: false, message: checked.error });
  const d = checked.data;

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ ok: false, message: "Lots of people are registering right now. Please try again in a moment." });

  try {
    const sh = getSheet_();
    const count = countTeams_(sh);

    if (count >= CONFIG.MAX_TEAMS) {
      return json_({ ok: false, message: "Sorry, all " + CONFIG.MAX_TEAMS + " team slots are full.", registered: count, max: CONFIG.MAX_TEAMS });
    }

    if (count > 0) {
      const rows = sh.getRange(2, 1, count, HEADERS.length).getValues();
      const lc = (x) => String(x).trim().toLowerCase();
      const teams = rows.map((r) => lc(r[2]));
      const emails = rows.flatMap((r) => [lc(r[4]), lc(r[8])]);
      const regs = rows.flatMap((r) => [lc(r[6]), lc(r[10])]);

      if (teams.includes(lc(d.teamName))) return json_({ ok: false, message: "The team name \"" + d.teamName + "\" is already taken." });
      const dupReg = [d.m1RegNo, d.m2RegNo].find((x) => regs.includes(lc(x)));
      if (dupReg) return json_({ ok: false, message: "Reg No " + dupReg + " is already registered in another team." });
      const dupEmail = [d.m1Email, d.m2Email].find((x) => emails.includes(lc(x)));
      if (dupEmail) return json_({ ok: false, message: dupEmail + " is already registered in another team." });
    }

    const slot = count + 1;
    sh.appendRow([slot, new Date(), ...FIELDS.map((f) => safe_(d[f]))]);
    SpreadsheetApp.flush();

    if (CONFIG.SEND_CONFIRMATION) sendConfirmation_(d, slot);

    return json_({
      ok: true,
      message: "Team \"" + d.teamName + "\" registered! See you on " + CONFIG.EVENT_WHEN + ".",
      teamName: d.teamName,
      slot: slot,
      registered: slot,
      max: CONFIG.MAX_TEAMS,
    });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, message: "Something went wrong. Please try again." });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- optional confirmation email ---------- */
function sendConfirmation_(d, slot) {
  try {
    const subject = CONFIG.EVENT_NAME + " — Team \"" + d.teamName + "\" registered (#" + slot + ")";
    const body =
      "Hi " + d.m1Name + " & " + d.m2Name + ",\n\n" +
      "Your team \"" + d.teamName + "\" is registered for " + CONFIG.EVENT_NAME + " (slot #" + slot + ").\n\n" +
      "When:  " + CONFIG.EVENT_WHEN + "\n" +
      "Where: " + CONFIG.EVENT_WHERE + "\n\n" +
      "Bring your laptop with offline presentation software (PowerPoint / LibreOffice / Keynote) and a charger.\n" +
      "No AI tools and no internet during the preparation phase.\n\n" +
      "— Association of Computer Engineers, Dept. of CSE";
    MailApp.sendEmail({ to: d.m1Email + "," + d.m2Email, subject: subject, body: body, name: "ACE · " + CONFIG.EVENT_NAME });
  } catch (err) {
    console.error("Email failed", err); // registration still counts
  }
}

/** Run once from the editor: creates the sheet + asks for permissions. */
function setup() {
  getSheet_();
  if (CONFIG.SEND_CONFIRMATION) MailApp.getRemainingDailyQuota();
}
