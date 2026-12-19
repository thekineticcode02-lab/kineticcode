/** THE KINETIC CODE: Enquiry Management + Gallery Uploads (Google Apps Script)
 *  Stores enquiries in a Google Sheet, emails you on every new one,
 *  serves a private admin dashboard (Admin.html), and stores "Our work" photos
 *  uploaded from the website's "Add photo" button in a Drive folder. */

var ADMIN_EMAIL    = "your-email@gmail.com";   // 1. where new-enquiry emails go
var ADMIN_PASSWORD = "change-this-password";   // 2. your dashboard password (use something long)
var SHEET_NAME     = "Enquiries";
var GALLERY_SHEET  = "Gallery";                // second tab, created automatically
var GALLERY_FOLDER_NAME = "Kinetic Code Gallery";
var MAX_UPLOAD_CHARS = 10 * 1024 * 1024;       // about 7 MB photo after encoding

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["ID", "Received", "Name", "Email", "Phone", "Message", "Status", "Read"]);
    sh.setFrozenRows(1);
    sh.getRange("A:F").setNumberFormat("@"); // plain text, blocks spreadsheet formulas
  }
  return sh;
}
function gallerySheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(GALLERY_SHEET);
  if (!sh) {
    sh = ss.insertSheet(GALLERY_SHEET);
    sh.appendRow(["ID", "Added", "Caption", "FileId", "Height", "Url"]);
    sh.setFrozenRows(1);
    sh.getRange("A:F").setNumberFormat("@");
  }
  return sh;
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function clean_(s, max) { return String(s || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max); }

/** Public form submissions and gallery uploads land here */
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.website) return out_({ ok: true });                 // honeypot: bots fill this

    if (d.action === "gallery_upload") {
      try { return out_({ ok: true, url: galleryUpload_(d) }); }
      catch (err) { return out_({ ok: false, error: String(err.message || "Upload failed") }); }
    }

    var name = clean_(d.name, 100), email = clean_(d.email, 150),
        phone = clean_(d.phone, 30), msg = clean_(d.message, 3000);
    if (!name || !msg || (!email && !phone)) return out_({ ok: false, error: "missing" });
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out_({ ok: false, error: "email" });

    var cache = CacheService.getScriptCache(), key = "rl_" + (email || phone).toLowerCase();
    if (cache.get(key)) return out_({ ok: false, error: "slow" }); // 1 enquiry per contact per minute
    cache.put(key, "1", 60);

    var lock = LockService.getScriptLock(); lock.waitLock(15000);
    sheet_().appendRow([Utilities.getUuid(), new Date().toISOString(), name, email, phone, msg, "pending", "no"]);
    lock.releaseLock();

    MailApp.sendEmail({
      to: ADMIN_EMAIL,
      replyTo: email || ADMIN_EMAIL,
      subject: "New enquiry from " + name + " | The Kinetic Code",
      body: "You have a new website enquiry.\n\nName: " + name + "\nEmail: " + (email || "-") +
            "\nPhone: " + (phone || "-") + "\n\nMessage:\n" + msg +
            "\n\nOpen your dashboard to read, resolve or delete it:\n" + ScriptApp.getService().getUrl()
    });
    return out_({ ok: true });
  } catch (err) { return out_({ ok: false, error: "server" }); }
}

/** Public: ?action=gallery returns the uploaded photos. No parameter returns the dashboard page. */
function doGet(e) {
  if (e && e.parameter && e.parameter.action === "gallery") {
    return out_({ ok: true, items: galleryItems_() });
  }
  return HtmlService.createHtmlOutputFromFile("Admin")
    .setTitle("Kinetic Code Enquiries")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

function auth_(pw) {
  var c = CacheService.getScriptCache(), fails = Number(c.get("fails") || 0);
  if (fails >= 5) throw new Error("Too many wrong attempts. Try again in 10 minutes.");
  if (String(pw) !== ADMIN_PASSWORD) { c.put("fails", String(fails + 1), 600); throw new Error("Wrong password"); }
  c.remove("fails");
}
function rows_() { return sheet_().getDataRange().getValues(); }

function adminList(pw) {
  auth_(pw);
  return rows_().slice(1).map(function (r) {
    return { id: String(r[0]), received: String(r[1]), name: String(r[2]), email: String(r[3]),
             phone: String(r[4]), message: String(r[5]), status: String(r[6]), read: String(r[7]) };
  }).reverse(); // newest first
}
function adminUpdate(pw, id, status, read) {
  auth_(pw);
  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  var sh = sheet_(), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][0]) === id) {
    if (status === "pending" || status === "resolved") sh.getRange(i + 1, 7).setValue(status);
    if (read === "yes" || read === "no") sh.getRange(i + 1, 8).setValue(read);
    break;
  }
  lock.releaseLock(); return true;
}
function adminDelete(pw, id) {
  auth_(pw);
  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  var sh = sheet_(), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][0]) === id) { sh.deleteRow(i + 1); break; }
  lock.releaseLock(); return true;
}

/* ===== Gallery ("Our work") ===== */

function galleryFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty("GALLERY_FOLDER");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* folder deleted: make a new one */ } }
  var f = DriveApp.createFolder(GALLERY_FOLDER_NAME);
  props.setProperty("GALLERY_FOLDER", f.getId());
  return f;
}

function galleryItems_() {
  var v = gallerySheet_().getDataRange().getValues(), items = [];
  for (var i = 1; i < v.length; i++) {
    if (!v[i][5]) continue;
    items.push({ p: String(v[i][5]), t: String(v[i][2] || "Our work"), h: Number(v[i][4]) || 400 });
  }
  return items;
}

function galleryUpload_(d) {
  auth_(d.pw);                                    // same password as the dashboard
  var data = String(d.data || "");
  if (!data || data.length > MAX_UPLOAD_CHARS) throw new Error("Photo is missing or too large (max about 7 MB).");
  data = data.replace(/^data:image\/\w+;base64,/, "");
  var blob = Utilities.newBlob(Utilities.base64Decode(data), "image/jpeg", "kinetic-" + Date.now() + ".jpg");

  var file = galleryFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); // lets the website show it
  var url = "https://drive.google.com/thumbnail?id=" + file.getId() + "&sz=w1600";
  var h = Math.min(Math.max(Math.round(Number(d.h) || 400), 200), 800);

  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  gallerySheet_().appendRow([Utilities.getUuid(), new Date().toISOString(), clean_(d.caption, 80),
                             file.getId(), h, url]);
  lock.releaseLock();
  return url;
}
