/* The Kinetic Code - SETTINGS. Edit this file to change contact details, team and gallery. */
// Add the official details here to switch on WhatsApp and email.
var WA_NUMBER = "";   // e.g. "919800000000" (country code, no +)
var EMAIL = "";       // e.g. "hello@example.com"
// Paste your Apps Script web app URL here (see SETUP.txt). Enquiries are emailed to you and saved in your dashboard.
var ENQUIRY_URL = "https://script.google.com/macros/s/AKfycbwK8826vnxM8UTcItxT27QIaNshY2g9jvyIagZ-O1PhSvwWUwRaP7sebvgHInXIhnSAhw/exec";   // e.g. "https://script.google.com/macros/s/XXXX/exec"

// ===== EDIT HERE: photos =====
// Google Drive: share as "Anyone with the link", then paste the link. Normal image links also work.
var TEAM_PHOTO = "";   // wide team photo for the top banner
// Personal contacts shown in each pop-up: ph = phone (e.g. "+919800000000"), em = email, ig = Instagram handle.
// Leave them empty and the pop-up shows The Kinetic Code's main contacts instead.
var TEAM = [
  {n:"Novel Jekrus", r:"Founder", d:["Multisports coach with 6+ years of teaching experience","Sports analytics","Sports physiotherapy","Certified toddler training","Mountain sports: hiking, trekking, camping","Head coach at Grow With Games"], p:"images/team/novel.webp", ph:"", em:"", ig:""},
  {n:"Raksha Mewada", r:"Neuro Physiotherapy Head", d:["Masters in Neuro Physiotherapy"], p:"images/team/raksha.webp", ph:"", em:"", ig:""},
  {n:"Scholastica Furtado", r:"Community Head", d:["Masters in Community Physiotherapy"], p:"images/team/scholastica.webp", ph:"", em:"", ig:""},
  {n:"Janvhi Satam", r:"Sports Physio Lead", d:["Swimming expertise"], p:"images/team/janvhi.webp", ph:"", em:"", ig:""},
  {n:"Samuel Joseph", r:"Sports Strategist", d:["On-ground physiotherapy","Multisports","3+ years of experience handling children"], p:"images/team/samuel.webp", ph:"", em:"", ig:""},
  {n:"Jonathan Bense", r:"Football Coach", d:["4+ years of experience","Toddlers to adults"], p:"images/team/jonathan.webp", ph:"", em:"", ig:""},
  {n:"Nikhil Shirse", r:"Basketball Coach", d:["4 years of experience: 2 in Solapur, 2 in Pune"], p:"images/team/nikhil.webp", ph:"", em:"", ig:""},
  {n:"Krisha Shah", r:"Performance Data Lead", d:[], p:"images/team/krisha.webp", ph:"", em:"", ig:""},
  {n:"Sanjivan Dongardive", r:"Social Media Head", d:[], p:"images/team/sanjivan.webp", ph:"", em:"", ig:""},
  {n:"Alvin James", r:"Social Media Team", d:[], p:"", ph:"", em:"", ig:""}
];
var GALLERY = [
  {p:"images/gallery/g1.webp", t:"Team moments", h:300},
  {p:"images/gallery/g2.webp", t:"Event physiotherapy", h:533},
  {p:"images/gallery/g3.webp", t:"Physio at events", h:533},
  {p:"images/gallery/g4.webp", t:"Kids coaching", h:400},
  {p:"images/gallery/g5.webp", t:"Medical and recovery zone", h:533},
  {p:"images/gallery/g6.webp", t:"Sports massage at events", h:533},
  {p:"images/gallery/g7.webp", t:"Football events", h:267},
  {p:"images/gallery/g8.webp", t:"On-ground physiotherapy", h:533},
  {p:"images/gallery/g9.webp", t:"Physio workshop", h:533},
  {p:"images/gallery/g10.webp", t:"Basketball coaching", h:533},
  {p:"images/gallery/g11.webp", t:"Stretching and recovery", h:533},
  {p:"images/gallery/g12.webp", t:"Chess", h:400},
  {p:"images/gallery/g13.webp", t:"Pickleball tournament", h:533},
  {p:"images/gallery/g14.webp", t:"Table tennis", h:533},
  {p:"images/gallery/g15.webp", t:"Health check camp", h:533},
  {p:"images/gallery/g16.webp", t:"Fitness session", h:400},
  {p:"images/gallery/g17.webp", t:"Mobility work at events", h:533},
  {p:"images/gallery/g18.webp", t:"Young athlete care", h:533},
  {p:"images/gallery/g19.webp", t:"Football party", h:267},
  {p:"images/gallery/g20.webp", t:"Awards day", h:533},
  {p:"images/gallery/g21.webp", t:"Kids football", h:533}
];   // photo and caption for each tile (links also work: p:"https://drive.google.com/...")
var LABELS = ["Coaching session","Rehab","Event","Conditioning","Workshop","Behind the scenes"];
