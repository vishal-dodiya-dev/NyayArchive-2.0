"use strict";
/* NyayArchive Demo — browser-only, fictional sample data.
   Real project: https://github.com/vishal-dodiya-dev/NyayArchive-2.0 */

var STATIONS = [
  { name: "Record Room", officer: "Mahi Shree", status: "Stored" },
  { name: "Clerk", officer: "Meghraj", status: "In Movement" },
  { name: "Courtroom", officer: "Vishal", status: "In Court" },
  { name: "Judge's Office", officer: "Sumera", status: "In Movement" }
];

function ev(title, detail, time, blocked) {
  return { title: title, detail: detail, time: time, blocked: !!blocked };
}

var files = [
  {
    id: "NA-2026-001", caseNo: "CS/118/2026", type: "Civil", year: 2026,
    location: "Record Room", status: "Stored", holder: "Mahi Shree",
    date: "2026-01-14", nextStation: 1, lastScanner: "Mahi Shree",
    desc: "Fictional demo: contractor payment and property boundary dispute.",
    documents: ["Petition", "Property map", "Payment receipts", "Court order"],
    timeline: [
      ev("File registered", "NA-2026-001 registered at Record Room by Mahi Shree.", "14 Jan 2026, 9:20 AM"),
      ev("Scanned at Record Room", "Mahi Shree scanned the file. Next station: Clerk (Meghraj).", "14 Jan 2026, 9:25 AM")
    ]
  },
  {
    id: "NA-2026-002", caseNo: "CR/204/2026", type: "Criminal", year: 2026,
    location: "Clerk", status: "In Movement", holder: "Meghraj",
    date: "2026-02-03", nextStation: 2, lastScanner: "Meghraj",
    desc: "Fictional demo: procedural hearing and witness statement review.",
    documents: ["Charge sheet", "Witness statements", "Evidence list"],
    timeline: [
      ev("Scanned at Record Room", "Mahi Shree scanned the file. Next station: Clerk (Meghraj).", "3 Feb 2026, 10:00 AM"),
      ev("Scanned at Clerk", "Meghraj scanned the file. Next station: Courtroom (Vishal).", "3 Feb 2026, 10:10 AM")
    ]
  },
  {
    id: "NA-2026-003", caseNo: "FM/057/2026", type: "Family", year: 2026,
    location: "Courtroom", status: "In Court", holder: "Vishal",
    date: "2026-02-18", nextStation: 3, lastScanner: "Vishal",
    desc: "Fictional demo: maintenance and custody hearing papers.",
    documents: ["Application", "Income proof", "Hearing notice"],
    timeline: [
      ev("Scanned at Clerk", "Meghraj scanned the file. Next station: Courtroom (Vishal).", "18 Feb 2026, 11:00 AM"),
      ev("Scanned at Courtroom", "Vishal scanned the file. Next station: Judge's Office (Sumera).", "18 Feb 2026, 11:30 AM")
    ]
  },
  {
    id: "NA-2026-004", caseNo: "PR/311/2025", type: "Property", year: 2025,
    location: "Judge's Office", status: "In Movement", holder: "Sumera",
    date: "2025-11-27", nextStation: 0, lastScanner: "Sumera",
    desc: "Fictional demo: land record correction and title verification.",
    documents: ["Sale deed copy", "Land records", "Survey report", "Affidavit"],
    timeline: [
      ev("Scanned at Courtroom", "Vishal scanned the file. Next station: Judge's Office (Sumera).", "27 Nov 2025, 2:00 PM"),
      ev("Scanned at Judge's Office", "Sumera scanned the file. Next station: Record Room (Mahi Shree).", "27 Nov 2025, 3:15 PM")
    ]
  },
  {
    id: "NA-2026-005", caseNo: "CM/089/2026", type: "Commercial", year: 2026,
    location: "Record Room", status: "Stored", holder: "Mahi Shree",
    date: "2026-03-05", nextStation: -1, lastScanner: null,
    desc: "Fictional demo: business contract and payment dispute.",
    documents: ["Contract copy", "Invoices", "Legal notice"],
    timeline: [
      ev("File registered", "NA-2026-005 registered at Record Room. Waiting for first scan at Record Room (Mahi Shree).", "5 Mar 2026, 10:00 AM")
    ]
  },
  {
    id: "NA-2026-006", caseNo: "CS/402/2026", type: "Civil", year: 2026,
    location: "Clerk", status: "In Movement", holder: "Meghraj",
    date: "2026-03-12", nextStation: 2, lastScanner: "Meghraj",
    desc: "Fictional demo: rent agreement and eviction notice case.",
    documents: ["Rent agreement", "Notice copy", "Rent receipts"],
    timeline: [
      ev("Scanned at Record Room", "Mahi Shree scanned the file. Next station: Clerk (Meghraj).", "12 Mar 2026, 9:40 AM"),
      ev("Scanned at Clerk", "Meghraj scanned the file. Next station: Courtroom (Vishal).", "12 Mar 2026, 10:05 AM")
    ]
  }
];

var alerts = [];
var activity = [];
files.forEach(function (f) {
  f.timeline.forEach(function (e) { activity.push({ fileId: f.id, title: e.title, detail: e.detail, time: e.time, blocked: e.blocked }); });
});
activity.reverse();

function nowLabel() {
  return new Date().toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}
function expectedStation(file) { return file.nextStation === -1 ? 0 : file.nextStation; }

/* Core scan logic. Returns {ok, message}. Out-of-order scans are blocked,
   the file stays unchanged, and an alert goes to the previous scanner
   (or Mahi Shree for a wrong first scan). */
function scanFile(file, stationIndex) {
  var expected = expectedStation(file);
  var station = STATIONS[stationIndex];
  if (stationIndex !== expected) {
    var need = STATIONS[expected];
    var alertTo = file.lastScanner || "Mahi Shree";
    var msg = "Scan blocked at " + station.name + ". File " + file.id +
      " must be scanned at " + need.name + " (" + need.officer + ") first. Alert sent to " + alertTo + ".";
    alerts.unshift({ to: alertTo, text: msg, time: nowLabel() });
    var blockedEvent = ev("Blocked scan at " + station.name,
      station.officer + " tried to scan before " + need.name + ". File unchanged. Alert sent to " + alertTo + ".",
      nowLabel(), true);
    file.timeline.unshift(blockedEvent);
    activity.unshift({ fileId: file.id, title: blockedEvent.title, detail: blockedEvent.detail, time: blockedEvent.time, blocked: true });
    return { ok: false, message: msg };
  }
  var previousHolder = file.holder;
  file.location = station.name;
  file.status = station.status;
  file.holder = station.officer;
  file.lastScanner = station.officer;
  file.nextStation = (stationIndex + 1) % STATIONS.length;
  var next = STATIONS[file.nextStation];
  var event = ev("Scanned at " + station.name,
    station.officer + " scanned the file (previous holder: " + previousHolder + "). Next station: " +
    next.name + " (" + next.officer + ").", nowLabel());
  file.timeline.unshift(event);
  activity.unshift({ fileId: file.id, title: event.title, detail: event.detail, time: event.time, blocked: false });
  return { ok: true, message: "Scan accepted at " + station.name + ". File is now with " + station.officer +
    ". Next station: " + next.name + " (" + next.officer + ")." };
}

function findFile(id) {
  id = String(id || "").trim().toUpperCase();
  for (var i = 0; i < files.length; i++) if (files[i].id === id) return files[i];
  return null;
}
function searchFiles(q) {
  q = String(q || "").trim().toLowerCase();
  if (!q) return files.slice();
  return files.filter(function (f) {
    return [f.id, f.caseNo, f.type, f.location, f.holder, f.status].join(" ").toLowerCase().indexOf(q) !== -1;
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { STATIONS: STATIONS, files: files, alerts: alerts, scanFile: scanFile, findFile: findFile, searchFiles: searchFiles, expectedStation: expectedStation };
}

/* ---------- Browser UI ---------- */
if (typeof document !== "undefined") {
  var selectedId = null;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var badgeClass = function (s) { return "badge b-" + s.replace(/\s+/g, "-"); };

  function renderStats() {
    var court = files.filter(function (f) { return f.status === "In Court"; }).length;
    var stored = files.filter(function (f) { return f.status === "Stored"; }).length;
    var move = files.filter(function (f) { return f.status === "In Movement"; }).length;
    document.getElementById("stats").innerHTML =
      stat("Total files", files.length, "Fictional sample records") +
      stat("In court", court, "Currently in Courtroom") +
      stat("In archive", stored, "Safely stored in records") +
      stat("In movement", move, "Between stations") +
      stat("Alerts", alerts.length, "Blocked out-of-order scans");
  }
  function stat(label, value, sub) {
    return '<article class="stat"><span class="stat-label">' + label + '</span><b>' + value + '</b><small>' + sub + '</small></article>';
  }

  function renderFiles() {
    var q = document.getElementById("searchBox").value;
    var list = searchFiles(q);
    document.getElementById("fileGrid").innerHTML = list.length ? list.map(function (f) {
      return '<button type="button" class="file-card' + (f.id === selectedId ? " selected" : "") + '" data-id="' + f.id + '">' +
        '<span class="fid">' + f.id + '</span> <span class="' + badgeClass(f.status) + '">' + f.status + '</span>' +
        '<div class="fcase">' + esc(f.caseNo) + " · " + esc(f.type) + " · " + f.year + '</div>' +
        '<div class="fmeta">📍 ' + esc(f.location) + "<br>👤 " + esc(f.holder) + "</div></button>";
    }).join("") : '<div class="empty">No file found. Try NA-2026-001.</div>';
    document.getElementById("searchCount").textContent = list.length + " of " + files.length + " sample files";
    Array.prototype.forEach.call(document.querySelectorAll(".file-card"), function (card) {
      card.addEventListener("click", function () { selectFile(card.getAttribute("data-id")); });
    });
  }

  function renderRecent() {
    document.getElementById("recent").innerHTML = activity.slice(0, 6).map(function (e) {
      return '<div class="it' + (e.blocked ? " blocked" : "") + '"><div class="event-title">' +
        esc(e.fileId) + " — " + esc(e.title) + '</div><div class="event-detail">' + esc(e.detail) +
        "</div><small>" + esc(e.time) + "</small></div>";
    }).join("");
  }

  function renderAlerts() {
    var badge = document.getElementById("alertBadge");
    badge.hidden = alerts.length === 0;
    badge.textContent = alerts.length;
    document.getElementById("alertsList").innerHTML = alerts.length ? alerts.map(function (a) {
      return '<div class="alert-item"><b>To ' + esc(a.to) + ":</b> " + esc(a.text) + "<small>" + esc(a.time) + "</small></div>";
    }).join("") : '<div class="empty">No alerts yet. Try scanning a file at the wrong station.</div>';
  }

  function selectFile(id) {
    selectedId = id;
    renderFiles();
    renderDetail();
    document.getElementById("detailPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderDetail(message, ok) {
    var f = findFile(selectedId);
    var panel = document.getElementById("detailPanel");
    if (!f) { panel.hidden = true; return; }
    panel.hidden = false;
    var expected = expectedStation(f);
    var next = STATIONS[expected];
    document.getElementById("detail").innerHTML =
      '<div class="detail-head"><div><p class="eyebrow">FILE DETAILS · DEMO — SAMPLE DATA</p><h2>' + f.id + '</h2>' +
      '<span class="' + badgeClass(f.status) + '">' + f.status + '</span></div>' +
      '<div class="qr-label"><div class="qr">▦▦▦</div><b>' + f.id + '</b><small>QR label contains only the file ID</small></div></div>' +
      '<div class="detail-grid">' +
      cell("Case number", f.caseNo) + cell("Case type", f.type) + cell("Case year", f.year) +
      cell("Current location", f.location) + cell("Current holder", f.holder) + cell("File date", f.date) +
      cell("Next station", next.name + " (" + next.officer + ")") + "</div>" +
      "<p><b>Case summary:</b> " + esc(f.desc) + "</p>" +
      "<p><b>Documents inside the file:</b></p><ul class=\"doc-list\">" +
      f.documents.map(function (d) { return "<li>✓ " + esc(d) + "</li>"; }).join("") + "</ul>" +
      '<div class="scan-box"><h3>Simulated station scan</h3>' +
      "<p>Route: Record Room → Clerk → Courtroom → Judge's Office → Record Room. " +
      "Only the expected next station can scan. A wrong-station scan is blocked and alerts the previous officer. " +
      "Expected now: <b>" + next.name + " (" + next.officer + ")</b>.</p>" +
      '<div class="scan-btns">' + STATIONS.map(function (s, i) {
        return '<button type="button" class="btn' + (i === expected ? " expected" : "") + '" data-station="' + i + '">Scan at ' +
          s.name + "<small>" + s.officer + "</small></button>";
      }).join("") + "</div>" +
      (message ? '<div class="msg ' + (ok ? "ok" : "err") + '">' + esc(message) + "</div>" : "") +
      "</div>" +
      '<h3 style="margin-top:20px">Movement timeline</h3><div class="timeline">' +
      f.timeline.map(function (e) {
        return '<div class="it' + (e.blocked ? " blocked" : "") + '"><div class="event-title">' + esc(e.title) +
          '</div><div class="event-detail">' + esc(e.detail) + "</div><small>" + esc(e.time) + "</small></div>";
      }).join("") + "</div>";
    Array.prototype.forEach.call(document.querySelectorAll("[data-station]"), function (btn) {
      btn.addEventListener("click", function () {
        var result = scanFile(f, Number(btn.getAttribute("data-station")));
        renderStats(); renderFiles(); renderRecent(); renderAlerts();
        renderDetail(result.message, result.ok);
      });
    });
  }
  function cell(label, value) { return "<div><small>" + label + "</small><b>" + esc(value) + "</b></div>"; }

  document.getElementById("searchBox").addEventListener("input", renderFiles);
  document.getElementById("alertsBtn").addEventListener("click", function () {
    renderAlerts();
    var m = document.getElementById("alertsModal");
    m.classList.add("open"); m.setAttribute("aria-hidden", "false");
  });
  document.getElementById("alertsClose").addEventListener("click", function () {
    var m = document.getElementById("alertsModal");
    m.classList.remove("open"); m.setAttribute("aria-hidden", "true");
  });
  document.getElementById("alertsModal").addEventListener("click", function (e) {
    if (e.target === this) { this.classList.remove("open"); this.setAttribute("aria-hidden", "true"); }
  });

  renderStats(); renderFiles(); renderRecent(); renderAlerts();
  selectFile("NA-2026-001");
  window.scrollTo(0, 0);
}
