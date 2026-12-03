#!/usr/bin/env node
/**
 * Build the upload page: one card per video, with a copy button for the title,
 * description, pinned comment and tags, and the character count of each
 * against YouTube's limit. Shorts and long-form, in one page.
 *
 *   node tools/upload.js          build ops/upload.html
 *   node tools/upload.js --check  parse only, print a table, write nothing
 *
 * Reads   films/<slug>/production.md   (the copy itself, both formats)
 *         films/<slug>/cues.json       (for a long-form "output" path)
 *         ops/pipeline.csv             (stage, publish date and time, url)
 *         ops/longform-pipeline.csv    (the same, for long-form)
 * Writes  ops/upload.html              (open it in the browser, copy into Studio)
 *
 * production.md is the single source of truth. Nothing is typed into the page
 * by hand: fix the copy in production.md and run this again. The headings and
 * the bold checklist labels it looks for are the ones in
 * templates/short/production.md.
 */
const fs = require("fs");
const path = require("path");

// ---- your channel -------------------------------------------------------
// The name printed on the page, and the time zone your calendar slots are
// written in. The offset is explicit so a slot that has gone by is judged the
// same way whatever clock this runs on. The accent colour is in the CSS below.
const CHANNEL = "Your Channel";
const TZ_LABEL = "";        // shown after each time, for example "IST"
const TZ_OFFSET = "+00:00"; // your calendar's offset, for example "+05:30"

const ROOT = path.resolve(__dirname, "..");
const FILMS = path.join(ROOT, "films");
const OUT = path.join(ROOT, "ops", "upload.html");
const CHECK = process.argv.includes("--check");

// Both formats live in films/. Which dashboard a slug appears in decides how it
// is packaged: a Short has a cover and a related video, a long-form video has a
// thumbnail, an end screen and chapters. A slug in neither is treated as a
// Short, so the page still works before you add long-form.
const FORMATS = [
  {
    format: "short",
    label: "Short",
    pipeline: path.join(ROOT, "ops", "pipeline.csv"),
    extras: ["Playlist", "Category", "Related video", "Schedule"],
    image: "cover.jpg",
  },
  {
    format: "longform",
    label: "Long-form",
    pipeline: path.join(ROOT, "ops", "longform-pipeline.csv"),
    extras: ["Playlist", "Category", "End screen", "Chapters", "Schedule"],
    image: "thumb.jpg",
  },
];

// Long-form sets its own output path in cues.json ("output"); a Short lands in
// final/<slug>.mp4.
function finalPath(slug) {
  const cues = path.join(FILMS, slug, "cues.json");
  if (fs.existsSync(cues)) {
    try {
      const out = JSON.parse(fs.readFileSync(cues, "utf8")).output;
      if (out) return String(out).replace(/\\/g, "/");
    } catch (e) { /* a broken cues.json is the build's problem, not this page's */ }
  }
  return "final/" + slug + ".mp4";
}

const fail = msg => { console.error("FAILED: " + msg); process.exit(1); };

// ---- pipeline.csv --------------------------------------------------------
function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function loadPipeline(file) {
  const bySlug = new Map();
  if (!fs.existsSync(file)) return bySlug;
  const [head, ...rows] = parseCsv(fs.readFileSync(file, "utf8")).filter(r => r.length > 1);
  for (const r of rows) {
    const o = Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()]));
    if (o.slug) bySlug.set(o.slug, o);
  }
  return bySlug;
}

// ---- production.md ------------------------------------------------------
// Headings are either "## Title" or "## 12. Title" (the launch film numbers them).
function section(md, name) {
  const re = new RegExp("^##[ \\t]+(?:\\d+\\.[ \\t]+)?" + name + "\\b[^\\n]*\\n", "im");
  const m = re.exec(md);
  if (!m) return "";
  const rest = md.slice(m.index + m[0].length);
  const end = rest.search(/^(?:##[ \t]|---[ \t]*$)/m);
  return (end === -1 ? rest : rest.slice(0, end)).trim();
}

// A blockquote, back to plain text: "> line" keeps its line, a bare ">" is a
// blank line between paragraphs. Anything after the quote (editing notes) is
// dropped.
function blockquote(sec) {
  const out = [];
  for (const line of sec.split(/\n/)) {
    if (/^>/.test(line)) out.push(line.replace(/^>[ \t]?/, "").replace(/[ \t]+$/, ""));
    else if (out.length && line.trim() === "") break;
    else if (out.length) break;
  }
  return out.join("\n").trim();
}

const firstBold = sec => (/\*\*([^*]+)\*\*/.exec(sec) || [, ""])[1].trim();
const firstCode = sec => (/`([^`]+)`/.exec(sec) || [, ""])[1].trim();
const plain = s => s.replace(/\*\*/g, "").replace(/`/g, "").trim();
// Checklist items are numbered 6b, 6c, 7 and so on, and the numbering moves.
// The colon sits inside the bold label or just after it, and an item may carry
// a bracket before it ("9. **End screen** (from 5:46 to 6:06): ...").
function item(md, label) {
  const re = new RegExp("^[ \\t]*\\d+[a-z]?\\.[ \\t]+\\*\\*" + label + "(?::\\*\\*|\\*\\*:?)[ \\t]*([^\\n]+)", "im");
  const m = re.exec(md);
  return m ? plain(m[1]) : "";
}

// A slot that has gone by means the film is live, whatever the dashboard still
// says: the stage column is filled in by hand, in the weekly pass. The slot is
// read in your calendar's time zone (TZ_OFFSET above), not the machine's.
const NOW = Date.now();
function slotPassed(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const t = /^\d{1,2}:\d{2}$/.test(time) ? time : "23:59";
  const ms = Date.parse(date + "T" + (t.length === 4 ? "0" + t : t) + ":00" + TZ_OFFSET);
  return Number.isFinite(ms) && ms <= NOW;
}

// slug -> { row, fmt }: the later dashboard wins, so a slug listed as long-form
// is packaged as long-form.
const rows = new Map();
for (const fmt of FORMATS) {
  for (const [slug, row] of loadPipeline(fmt.pipeline)) rows.set(slug, { row, fmt });
}

const slugs = fs.existsSync(FILMS)
  ? fs.readdirSync(FILMS).filter(d => fs.existsSync(path.join(FILMS, d, "production.md"))).sort()
  : [];

const films = [];
const problems = [];
{
  for (const slug of slugs) {
    const md = fs.readFileSync(path.join(FILMS, slug, "production.md"), "utf8");
    const found = rows.get(slug);
    const row = found ? found.row : {};
    const src = found ? found.fmt : FORMATS[0];
    const f = {
      slug,
      format: src.format,
      formatLabel: src.label,
      id: row.id || "",
      stage: row.stage || "unknown",
      series: row.series || "",
      date: row.publish_date || "",
      time: row.publish_time || row.publish_time_ist || "",
      url: row.url || "",
      title: firstBold(section(md, "Title")),
      description: blockquote(section(md, "Description")),
      hashtags: firstCode(section(md, "Hashtags")),
      comment: blockquote(section(md, "Pinned comment")),
      tags: item(md, "Tags"),
      extras: src.extras.map(k => [k, item(md, k)]).filter(([, v]) => v),
      files: [
        finalPath(slug),
        "films/" + slug + "/" + src.image,
        "films/" + slug + "/captions.srt",
      ].map(rel => [rel, fs.existsSync(path.join(ROOT, rel))]),
    };
    f.passed = slotPassed(f.date, f.time);
    f.live = f.stage === "published" || f.passed;
    f.behind = f.passed && f.stage !== "published";
    for (const k of ["title", "description", "comment", "tags"]) {
      if (!f[k]) problems.push(slug + ": no " + k);
    }
    if (f.title.length > 100) problems.push(slug + ": title is " + f.title.length + " characters (YouTube allows 100)");
    if (f.tags.length > 500) problems.push(slug + ": tags are " + f.tags.length + " characters (YouTube allows 500)");
    films.push(f);
  }
}
if (!films.length) fail("no films/<slug>/production.md found");

// Next upload first: scheduled but not yet live, soonest date at the top.
const rank = f => (f.live ? 2 : f.date ? 0 : 1);
films.sort((a, b) => rank(a) - rank(b) || (a.date || "9999").localeCompare(b.date || "9999") || a.slug.localeCompare(b.slug));

// ---- the page -----------------------------------------------------------
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const today = new Date().toISOString().slice(0, 10);

function field(label, value, limit) {
  const n = value.length;
  const over = limit && n > limit;
  return `      <section class="f">
        <div class="fh">
          <span class="lab">${esc(label)}</span>
          <span class="cnt${over ? " over" : ""}">${n} chars${limit ? " / " + limit : ""}</span>
          <button class="copy" type="button">Copy</button>
        </div>
        <pre class="val">${esc(value)}</pre>
      </section>`;
}

function card(f) {
  const meta = [
    f.date ? `${f.date}${f.time ? " " + f.time + (TZ_LABEL ? " " + TZ_LABEL : "") : ""}` : "no slot yet",
    f.id, f.series,
  ].filter(Boolean);
  const extras = f.extras;
  const files = f.files;
  return `    <article class="card" data-stage="${esc(f.live ? "published" : f.stage)}" data-format="${esc(f.format)}" data-find="${esc((f.slug + " " + f.title).toLowerCase())}">
      <header class="ch">
        <div>
          <h2>${esc(f.title)}</h2>
          <p class="meta"><code>${esc(f.slug)}</code> <span class="fmt f-${esc(f.format)}">${esc(f.formatLabel)}</span> ${esc(meta.join("  /  "))}</p>
        </div>
        <span class="chip s-${esc(f.live ? "published" : f.stage)}">${esc(f.live ? "published" : f.stage)}</span>
      </header>
${field("Title", f.title, 100)}
${field("Description", f.description, 5000)}
${field("Pinned comment", f.comment, 10000)}
${field("Tags", f.tags, 500)}
${f.hashtags ? field("Hashtags", f.hashtags) : ""}
      <footer class="cf">
        <ul class="kv">${extras.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join("")}</ul>
        <ul class="files">${files.map(([p, ok]) => `<li class="${ok ? "ok" : "missing"}"><code>${esc(p)}</code>${ok ? "" : " missing"}</li>`).join("")}</ul>
      </footer>
    </article>`;
}

const toUpload = films.filter(f => !f.live).length;
const shorts = films.filter(f => f.format === "short").length;
const longform = films.length - shorts;
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(CHANNEL)}: upload copy</title>
<style>
:root{
  /* --accent is the one brand colour on the page: change it to yours, and the
     rgba(194,65,12,...) values below with it. */
  --ink:#070a1c; --deep:#0c1233; --cream:#f3efe6; --accent:#c2410c; --pale:#e6ebff;
  --line:rgba(230,235,255,.14);
}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--cream);
  font:16px/1.5 "Segoe UI",system-ui,-apple-system,sans-serif}
code,pre,.cnt{font-family:Consolas,ui-monospace,monospace}
header.top{position:sticky;top:0;z-index:5;background:rgba(7,10,28,.96);
  border-bottom:1px solid var(--line);padding:18px 24px;
  display:flex;flex-wrap:wrap;gap:16px;align-items:baseline}
header.top h1{margin:0;font-size:20px;letter-spacing:.14em;text-transform:uppercase}
header.top h1 b{color:var(--accent)}
.sub{margin:0;color:var(--pale);opacity:.6;font-size:13px}
.controls{margin-left:auto;display:flex;gap:14px;align-items:center;font-size:13px}
.controls input[type=search],.controls select{background:var(--deep);border:1px solid var(--line);
  color:var(--cream);border-radius:6px;padding:7px 10px;font-size:13px}
.controls input[type=search]{width:210px}
.controls label{color:var(--pale);opacity:.75;cursor:pointer;user-select:none}
main{padding:24px;display:grid;gap:22px;max-width:1040px;margin:0 auto}
.card{background:var(--deep);border:1px solid var(--line);border-radius:12px;padding:20px}
.card.hide{display:none}
.ch{display:flex;gap:16px;align-items:flex-start;margin-bottom:16px}
.ch h2{margin:0 0 4px;font-size:19px;line-height:1.3}
.meta{margin:0;font-size:12px;color:var(--pale);opacity:.55}
.meta code{color:var(--accent);opacity:.85}
.fmt{display:inline-block;margin:0 4px;padding:1px 7px;border-radius:999px;font-size:10px;
  letter-spacing:.1em;text-transform:uppercase;border:1px solid var(--line)}
.fmt.f-longform{color:var(--accent);border-color:rgba(194,65,12,.45)}
.chip{margin-left:auto;flex:none;font-size:11px;letter-spacing:.1em;text-transform:uppercase;
  padding:4px 9px;border-radius:999px;border:1px solid var(--line);color:var(--pale)}
.s-published{background:rgba(194,65,12,.16);border-color:rgba(194,65,12,.5);color:var(--accent)}
.s-qc-passed{background:rgba(230,235,255,.1)}
.f{border-top:1px solid var(--line);padding:12px 0 2px}
.fh{display:flex;align-items:center;gap:12px;margin-bottom:7px}
.lab{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--pale);opacity:.65}
.cnt{font-size:11px;color:var(--pale);opacity:.4;margin-left:auto}
.cnt.over{color:var(--accent);opacity:1}
button.copy{flex:none;background:transparent;border:1px solid rgba(194,65,12,.55);
  color:var(--accent);border-radius:6px;padding:5px 14px;font-size:12px;
  letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
button.copy:hover{background:rgba(194,65,12,.14)}
button.copy.done{background:var(--accent);border-color:var(--accent);color:var(--ink)}
button.copy.err{border-color:#ff5a5a;color:#ff5a5a}
pre.val{margin:0;white-space:pre-wrap;word-break:break-word;background:rgba(7,10,28,.6);
  border:1px solid var(--line);border-radius:8px;padding:12px 14px;font-size:13.5px;
  line-height:1.55;color:var(--cream);max-height:none}
.cf{display:flex;flex-wrap:wrap;gap:10px 28px;margin-top:16px;padding-top:14px;
  border-top:1px solid var(--line);font-size:12px;color:var(--pale);opacity:.65}
.cf ul{margin:0;padding:0;list-style:none;display:grid;gap:4px}
.cf b{font-weight:600;opacity:.8}
.files code{opacity:.75}
.files .missing{color:var(--accent);opacity:.9}
.empty{color:var(--pale);opacity:.5;text-align:center;padding:40px}
@media print{body{background:#fff;color:#000}button.copy{display:none}}
</style>
</head>
<body>
<header class="top">
  <div>
    <h1>${esc(CHANNEL)} <b>upload copy</b></h1>
    <p class="sub">${films.length} videos (${shorts} Shorts, ${longform} long-form), ${toUpload} still to upload. Built ${today} from films/*/production.md. Edit the copy there, then run <code>npm run upload</code> again.</p>
  </div>
  <div class="controls">
    <input type="search" id="q" placeholder="title or slug" autocomplete="off">
    <select id="fmt" aria-label="format">
      <option value="">both formats</option>
      <option value="short">Shorts only</option>
      <option value="longform">long-form only</option>
    </select>
    <label><input type="checkbox" id="hidepub"> hide published</label>
  </div>
</header>
<main id="list">
${films.map(card).join("\n")}
  <p class="empty" id="empty" hidden>Nothing matches that filter.</p>
</main>
<script>
// Copy from the visible text, so what is copied is exactly what is shown.
function copy(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(text); });
  }
  return Promise.resolve(legacy(text));
}
function legacy(text) {
  var ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "-1000px";
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  var ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}
document.addEventListener("click", function (e) {
  var btn = e.target.closest("button.copy");
  if (!btn) return;
  var pre = btn.closest(".f").querySelector("pre.val");
  copy(pre.textContent).then(function (ok) {
    btn.classList.remove("done", "err");
    btn.classList.add(ok ? "done" : "err");
    var was = btn.dataset.label || (btn.dataset.label = btn.textContent);
    btn.textContent = ok ? "Copied" : "Select it";
    if (!ok) { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    setTimeout(function () { btn.textContent = was; btn.classList.remove("done", "err"); }, 1400);
  });
});
var q = document.getElementById("q"), hidepub = document.getElementById("hidepub"),
    fmt = document.getElementById("fmt"),
    cards = [].slice.call(document.querySelectorAll(".card")), empty = document.getElementById("empty");
function apply() {
  var term = q.value.trim().toLowerCase(), hp = hidepub.checked, only = fmt.value, shown = 0;
  cards.forEach(function (c) {
    var off = (hp && c.dataset.stage === "published") ||
      (only && c.dataset.format !== only) ||
      (term && c.dataset.find.indexOf(term) === -1);
    c.classList.toggle("hide", off);
    if (!off) shown++;
  });
  empty.hidden = shown > 0;
}
q.addEventListener("input", apply);
fmt.addEventListener("change", apply);
hidepub.addEventListener("change", apply);
</script>
</body>
</html>
`;

// ---- report -------------------------------------------------------------
const pad = (s, n) => String(s).padEnd(n).slice(0, n);
console.log(pad("slug", 24) + pad("format", 11) + pad("stage", 12) + pad("title", 6) +
  pad("desc", 6) + pad("cmnt", 6) + "tags");
for (const f of films) {
  console.log(pad(f.slug, 24) + pad(f.formatLabel, 11) + pad(f.live ? "published" : f.stage, 12) +
    pad(f.title.length, 6) + pad(f.description.length, 6) + pad(f.comment.length, 6) + f.tags.length);
}
const behind = films.filter(f => f.behind);
if (behind.length) {
  console.log("\n" + behind.length + " slot(s) gone by, still not marked published in ops/pipeline.csv:");
  for (const f of behind) console.log("  " + f.slug + "  " + f.date + " " + f.time + (TZ_LABEL ? " " + TZ_LABEL : "") + "  (stage: " + f.stage + ")");
}
if (problems.length) {
  console.error("\n" + problems.length + " problem(s):");
  for (const p of problems) console.error("  " + p);
}
if (/[^\x00-\x7F]/.test(html)) fail("the page is not pure ASCII");
if (CHECK) { console.log("\n--check: nothing written"); process.exit(problems.length ? 1 : 0); }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
console.log("\nwrote ops/upload.html  (" + films.length + " videos: " + shorts + " Shorts, " +
  longform + " long-form; " + toUpload + " to upload)");
if (problems.length) process.exit(1);
