"use strict";
/* Rename pass: change only this block when the final product name is chosen.
   The displayed name, page title and export file names follow this config. */
const PRODUCT = {
  name: "Meterly",
  slug: "meterly",
  tagline: "A simple meter for every AI tool.",
  version: "0.1.0"
};
const STORAGE_KEY = "meterly-v1";
const SYNC_ENDPOINT_KEY = "meterly-sync-endpoint";

const PROVIDER_DEFS = [
  { id: "chatgpt", name: "ChatGPT", icon: "assets/icons/chatgpt.png", plan: "Plus", price: 20 },
  { id: "gemini", name: "Gemini", icon: "assets/icons/googlegemini.svg", plan: "Advanced", price: 19.99 },
  { id: "perplexity", name: "Perplexity", icon: "assets/icons/perplexity.svg", plan: "Pro", price: 20 },
  { id: "claude", name: "Claude", icon: "assets/icons/claude.svg", plan: "Pro", price: 20 },
  { id: "muse", name: "Muse", icon: "assets/icons/metaai.png", plan: "Free", price: 0 },
  { id: "deepseek", name: "DeepSeek", icon: "assets/icons/deepseek.svg", plan: "Free or API", price: 0 },
  { id: "grok", name: "Grok", icon: "assets/icons/grok.png", plan: "Premium", price: 30 }
];
const TASKS = ["Coding", "Writing", "Research", "Image", "Marketing", "Study", "Business", "Other"];

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const money = (n) => "$" + Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const todayISO = (offsetDays) => {
  const d = new Date(); d.setDate(d.getDate() + (offsetDays || 0));
  return d.toISOString().slice(0, 10);
};

function defaultProviders() {
  return PROVIDER_DEFS.map((p, i) => ({
    id: p.id, name: p.name, icon: p.icon, plan: p.plan, price: p.price,
    renewal: todayISO(6 + i * 4), limitPercent: [72, 54, 38, 61, 22, 15, 44][i]
  }));
}
function demoEntries() {
  const projects = ["YouTube channel", "Perfume store", "Client website", "Study notes", "Facebook page", "Open source app"];
  const weights = ["chatgpt", "chatgpt", "gemini", "perplexity", "claude", "muse", "deepseek", "grok", "chatgpt", "gemini"];
  const entries = [];
  let seed = 42;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let day = 13; day >= 0; day--) {
    const count = 3 + Math.floor(rnd() * 6);
    for (let i = 0; i < count; i++) {
      const provider = weights[Math.floor(rnd() * weights.length)];
      const api = provider === "deepseek" && rnd() > 0.5;
      entries.push({
        id: uid() + day + i, date: todayISO(-day), provider,
        task: TASKS[Math.floor(rnd() * TASKS.length)],
        project: projects[Math.floor(rnd() * projects.length)],
        minutes: 5 + Math.floor(rnd() * 40),
        rating: 3 + Math.floor(rnd() * 3),
        source: api ? "api" : "web",
        cost: api ? Math.round(rnd() * 400) / 10000 : null,
        tokens: api ? 2000 + Math.floor(rnd() * 30000) : null,
        demo: true
      });
    }
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}
function freshState(demo) {
  return { version: 1, demo: !!demo, budget: 120, providers: defaultProviders(), entries: demo ? demoEntries() : [] };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState(true);
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.providers) || !Array.isArray(parsed.entries)) return freshState(true);
    return parsed;
  } catch (e) { return freshState(true); }
}
let state = loadState();
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
save();

function applyProductName() {
  document.title = PRODUCT.name + ". " + PRODUCT.tagline;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((n) => {
    if (n.nodeValue && n.nodeValue.includes("Meterly") && PRODUCT.name !== "Meterly") {
      n.nodeValue = n.nodeValue.split("Meterly").join(PRODUCT.name);
    }
  });
}

let toastTimer = null;
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

const VIEW_TITLES = {
  overview: ["Overview", "Your AI spend, use and value in one calm dashboard."],
  providers: ["Providers", "Subscriptions, limits, renewals and waste alerts."],
  activity: ["Activity", "Quick log after each task. Web is approx, API can be exact."],
  insights: ["Insights", "Which AI earns its money, and which one does not."],
  sync: ["Sync", "Local first. Optional encrypted sync with your own free Cloudflare Worker."],
  settings: ["Settings", "Budget, backup, demo data and about."]
};
function showView(name) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + name));
  $$(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
  $("#pageTitle").textContent = VIEW_TITLES[name][0];
  $("#pageSub").textContent = VIEW_TITLES[name][1];
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$$(".nav-btn").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
$$("[data-goto]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.goto)));

function providerById(id) { return state.providers.find((p) => p.id === id) || { name: id, icon: "assets/logo.svg", price: 0 }; }
function entriesFor(id) { return state.entries.filter((e) => e.provider === id); }
function stats() {
  const spend = state.providers.reduce((s, p) => s + Number(p.price || 0), 0);
  const uses = state.entries.length;
  const rating = uses ? state.entries.reduce((s, e) => s + Number(e.rating || 0), 0) / uses : 0;
  const minutes = state.entries.reduce((s, e) => s + Number(e.minutes || 0), 0);
  const apiCost = state.entries.reduce((s, e) => s + Number(e.cost || 0), 0);
  return { spend, uses, rating, minutes, apiCost };
}
function nextRenewal() {
  const paid = state.providers.filter((p) => Number(p.price) > 0 && p.renewal)
    .sort((a, b) => a.renewal.localeCompare(b.renewal));
  return paid[0] || null;
}

function renderOverview() {
  const s = stats();
  $("#demoPill").style.display = state.demo ? "" : "none";
  $("#statsGrid").innerHTML = [
    ["Monthly spend", money(s.spend), "Subscriptions per month, plus " + money(s.apiCost) + " logged API cost"],
    ["Total uses", s.uses.toLocaleString(), "Logged prompts and tasks, last 14 days in demo"],
    ["Useful score", s.uses ? s.rating.toFixed(1) + " / 5" : "No data", "Average rating you gave the answers"],
    ["Time saved", (s.minutes / 60).toFixed(1) + "h", s.minutes.toLocaleString() + " minutes saved in total"]
  ].map((c) => `<div class="stat-card"><div class="label">${c[0]}</div><div class="value">${c[1]}</div><div class="hint">${c[2]}</div></div>`).join("");

  const days = [];
  for (let i = 13; i >= 0; i--) {
    const iso = todayISO(-i);
    days.push({ iso, count: state.entries.filter((e) => e.date === iso).length });
  }
  const max = Math.max(1, ...days.map((d) => d.count));
  $("#dayChart").innerHTML = days.map((d) =>
    `<div class="col" title="${d.iso}: ${d.count} uses"><span class="num">${d.count || ""}</span><div class="bar" style="height:${Math.max(3, (d.count / max) * 78)}%"></div></div>`
  ).join("");

  const pct = state.budget > 0 ? Math.min(100, Math.round((s.spend / state.budget) * 100)) : 0;
  $("#budgetPct").textContent = pct + "%";
  $("#budgetLabel").textContent = money(s.spend) + " of " + money(state.budget);
  $("#budgetRing").style.strokeDashoffset = String(314 - (314 * pct) / 100);
  const nr = nextRenewal();
  $("#nextRenewal").textContent = nr
    ? "Next renewal: " + nr.name + " on " + nr.renewal + ", " + money(nr.price) + "."
    : "No paid renewal date set.";

  const total = Math.max(1, s.uses);
  $("#providerShare").innerHTML = state.providers.map((p) => {
    const n = entriesFor(p.id).length;
    const share = Math.round((n / total) * 100);
    return `<div class="bar-row"><div class="name"><img class="p-icon" src="${p.icon}" alt=""><span>${esc(p.name)}</span></div>
      <div class="track"><div class="fill" style="width:${share}%"></div></div><div class="pct">${share}%</div></div>`;
  }).join("");

  const taskCounts = TASKS.map((t) => ({ t, n: state.entries.filter((e) => e.task === t).length }))
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const tMax = Math.max(1, ...taskCounts.map((x) => x.n));
  $("#taskChart").innerHTML = taskCounts.length ? taskCounts.map((x) =>
    `<div class="bar-row"><div class="name"><span>${esc(x.t)}</span></div>
     <div class="track"><div class="fill" style="width:${Math.round((x.n / tMax) * 100)}%"></div></div><div class="pct">${x.n}</div></div>`
  ).join("") : `<div class="empty">No activity yet. Log your first use.</div>`;
}

function wasteInfo(p) {
  const uses = entriesFor(p.id).length;
  if (Number(p.price) > 0 && uses < 10) return { label: "Waste alert, paid but low use", cls: "pill-red" };
  if (Number(p.price) > 0 && uses < 25) return { label: "Watch, use is low for the price", cls: "pill-amber" };
  if (Number(p.price) === 0) return { label: "Free plan", cls: "pill-green" };
  return { label: "Good use", cls: "pill-green" };
}
function renderProviders() {
  $("#providerGrid").innerHTML = state.providers.map((p) => {
    const list = entriesFor(p.id);
    const uses = list.length;
    const rating = uses ? (list.reduce((s, e) => s + Number(e.rating || 0), 0) / uses).toFixed(1) : "No data";
    const cpu = uses && Number(p.price) > 0 ? money(Number(p.price) / uses) : (Number(p.price) === 0 ? "$0.00" : "No uses");
    const w = wasteInfo(p);
    const limit = Math.max(0, Math.min(100, Number(p.limitPercent || 0)));
    return `<article class="provider-card">
      <div class="provider-top"><img class="p-icon" src="${p.icon}" alt="${esc(p.name)} icon">
        <div><strong>${esc(p.name)}</strong><span>${esc(p.plan || "Plan not set")}</span></div>
        <div class="provider-price"><strong>${money(p.price)}</strong><span>per month</span></div>
      </div>
      <div class="kv">
        <span>Uses logged</span><b>${uses}</b>
        <span>Cost per use</span><b>${cpu}</b>
        <span>Useful score</span><b>${rating}${uses ? " / 5" : ""}</b>
        <span>Renewal</span><b>${esc(p.renewal || "Not set")}</b>
      </div>
      <div class="muted">Limit used, ${limit}%</div>
      <div class="limit-track"><div class="limit-fill ${limit >= 85 ? "hot" : ""}" style="width:${limit}%"></div></div>
      <span class="pill ${w.cls}">${w.label}</span>
    </article>`;
  }).join("");
}

function stars(r) {
  const n = Math.max(0, Math.min(5, Math.round(Number(r || 0))));
  return "★".repeat(n) + "☆".repeat(5 - n);
}
function renderActivity() {
  const filter = $("#activityFilter").value;
  const list = state.entries.filter((e) => !filter || e.provider === filter)
    .slice().sort((a, b) => b.date.localeCompare(a.date));
  $("#activityList").innerHTML = list.length ? list.slice(0, 80).map((e) => {
    const p = providerById(e.provider);
    const extra = [
      e.project ? esc(e.project) : "",
      e.minutes ? e.minutes + " min saved" : "",
      e.source === "api" ? "API exact" : "Web approx",
      e.tokens ? Number(e.tokens).toLocaleString() + " tokens" : "",
      e.cost ? money(e.cost) : "",
      e.demo ? "Demo" : ""
    ].filter(Boolean).join(", ");
    return `<div class="activity-item">
      <img class="p-icon" src="${p.icon}" alt="">
      <div class="activity-main"><strong>${esc(p.name)}, ${esc(e.task)}</strong>
      <span>${esc(e.date)}${extra ? ", " + extra : ""}</span></div>
      <div class="activity-side"><span class="stars" aria-label="Rating ${e.rating} of 5">${stars(e.rating)}</span>
      <button class="icon-btn" data-delete="${e.id}" title="Delete entry" aria-label="Delete entry">×</button></div>
    </div>`;
  }).join("") : `<div class="empty">No entries yet. Add your first quick log above.</div>`;
  $$("[data-delete]").forEach((b) => b.addEventListener("click", () => {
    state.entries = state.entries.filter((e) => e.id !== b.dataset.delete);
    save(); renderAll(); toast("Entry deleted.");
  }));
}

function providerValue() {
  return state.providers.map((p) => {
    const list = entriesFor(p.id);
    const uses = list.length;
    const rating = uses ? list.reduce((s, e) => s + Number(e.rating || 0), 0) / uses : 0;
    const useful = list.filter((e) => Number(e.rating) >= 4).length;
    const costPerUseful = useful && Number(p.price) > 0 ? Number(p.price) / useful : (Number(p.price) === 0 && useful ? 0 : null);
    return { p, uses, rating, useful, costPerUseful };
  });
}
function renderInsights() {
  const vals = providerValue();
  const withUse = vals.filter((v) => v.uses > 0);
  const mostUseful = withUse.slice().sort((a, b) => (b.rating * Math.min(b.uses, 30)) - (a.rating * Math.min(a.uses, 30)))[0];
  const bestValue = vals.filter((v) => v.costPerUseful !== null).sort((a, b) => a.costPerUseful - b.costPerUseful)[0];
  const waste = vals.filter((v) => Number(v.p.price) > 0 && v.uses < 10);
  const s = stats();
  const cards = [
    ["Most useful AI", mostUseful ? mostUseful.p.name : "No data", mostUseful ? mostUseful.rating.toFixed(1) + " / 5 across " + mostUseful.uses + " uses" : "Log activity to see this"],
    ["Best value", bestValue ? bestValue.p.name : "No data", bestValue ? money(bestValue.costPerUseful) + " per useful result, rating 4 or 5" : "Needs paid plan plus useful ratings"],
    ["Waste warnings", String(waste.length), waste.length ? waste.map((v) => v.p.name).join(", ") + " paid but low use" : "No paid plan looks wasted right now"],
    ["Cost per use, all", s.uses ? money(s.spend / s.uses) : "No data", "Monthly subscriptions divided by logged uses"]
  ];
  $("#insightGrid").innerHTML = cards.map((c) =>
    `<div class="stat-card"><div class="label">${c[0]}</div><div class="value" style="font-size:25px">${esc(c[1])}</div><div class="hint">${esc(c[2])}</div></div>`
  ).join("");

  const recs = [];
  waste.forEach((v) => recs.push(["#dc2626", "Consider pausing " + v.p.name,
    "You pay " + money(v.p.price) + " per month but logged only " + v.uses + " uses. Try the free plan for one month, or use it more before renewal on " + (v.p.renewal || "the renewal date") + "."]));
  if (mostUseful) recs.push(["#059669", "Keep " + mostUseful.p.name + " as a main tool",
    "It has your strongest mix of rating and real use. Route more " + "important tasks to it and compare the result."]);
  if (bestValue && Number(bestValue.p.price) > 0) recs.push(["#0ea5e9", bestValue.p.name + " gives the best value",
    "At " + money(bestValue.costPerUseful) + " per useful result, it earns its subscription better than your other paid plans."]);
  const freeHeavy = vals.filter((v) => Number(v.p.price) === 0 && v.uses >= 10 && v.rating >= 4);
  freeHeavy.forEach((v) => recs.push(["#2563eb", v.p.name + " is free and working well",
    v.uses + " uses with a " + v.rating.toFixed(1) + " / 5 score. Before paying for a similar tool, check if this free option already covers the job."]));
  if (s.spend > state.budget && state.budget > 0) recs.push(["#d97706", "You are over budget",
    "Subscriptions total " + money(s.spend) + " against a " + money(state.budget) + " budget. Cutting the lowest use paid plan brings you back in line."]);
  if (!recs.length) recs.push(["#0ea5e9", "Log a few days of activity",
    "Recommendations appear after you log uses, ratings and subscription prices."]);
  $("#recommendations").innerHTML = recs.map((r) =>
    `<div class="rec"><span class="dot" style="background:${r[0]}"></span><div><strong>${esc(r[1])}</strong><span>${esc(r[2])}</span></div></div>`
  ).join("");
}

function fillProviderSelects() {
  const opts = state.providers.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
  $("#pfProvider").innerHTML = opts;
  $("#afProvider").innerHTML = opts;
  $("#activityFilter").innerHTML = `<option value="">All providers</option>` + opts;
  syncProviderForm();
}
function syncProviderForm() {
  const p = providerById($("#pfProvider").value || state.providers[0].id);
  $("#pfPlan").value = p.plan || "";
  $("#pfPrice").value = p.price;
  $("#pfRenewal").value = p.renewal || "";
  $("#pfLimit").value = p.limitPercent || 0;
}
function renderAll() {
  renderOverview(); renderProviders(); renderActivity(); renderInsights();
  $("#budgetInput").value = state.budget;
}

$("#pfProvider").addEventListener("change", syncProviderForm);
$("#providerForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const p = providerById($("#pfProvider").value);
  p.plan = $("#pfPlan").value.trim();
  p.price = Math.max(0, Number($("#pfPrice").value || 0));
  p.renewal = $("#pfRenewal").value;
  p.limitPercent = Math.max(0, Math.min(100, Number($("#pfLimit").value || 0)));
  save(); renderAll(); toast(p.name + " subscription saved.");
});
$("#activityForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  state.entries.unshift({
    id: uid(), date: todayISO(0), provider: $("#afProvider").value,
    task: $("#afTask").value, project: $("#afProject").value.trim(),
    minutes: Math.max(0, Number($("#afMinutes").value || 0)),
    rating: Math.max(1, Math.min(5, Number($("#afRating").value || 4))),
    source: $("#afSource").value,
    cost: $("#afCost").value === "" ? null : Math.max(0, Number($("#afCost").value)),
    tokens: $("#afTokens").value === "" ? null : Math.max(0, Number($("#afTokens").value))
  });
  state.demo = state.entries.some((e) => e.demo);
  save(); renderAll(); toast("Usage logged. Nice and honest.");
});
$("#activityFilter").addEventListener("change", renderActivity);
$("#settingsForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  state.budget = Math.max(0, Number($("#budgetInput").value || 0));
  save(); renderAll(); toast("Budget saved.");
});

function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$("#btnFresh").addEventListener("click", () => {
  if (!confirm("Start fresh? Demo and logged data will be removed. Export first if you need a backup.")) return;
  state = freshState(false); save(); fillProviderSelects(); renderAll(); toast("Fresh start. Log your first real use.");
});
$("#btnDemo").addEventListener("click", () => {
  if (!confirm("Load demo data? This replaces current local data.")) return;
  state = freshState(true); save(); fillProviderSelects(); renderAll(); toast("Demo data loaded.");
});
$("#btnClear").addEventListener("click", () => {
  if (!confirm("Clear all local data? This cannot be undone.")) return;
  localStorage.removeItem(STORAGE_KEY);
  state = freshState(false); save(); fillProviderSelects(); renderAll(); toast("All local data cleared.");
});
$("#btnExportJson").addEventListener("click", () => {
  download(PRODUCT.slug + "-backup.json", JSON.stringify(state, null, 2), "application/json");
  toast("JSON backup exported.");
});
$("#btnExportCsv").addEventListener("click", () => {
  const rows = [["date", "provider", "task", "project", "minutes_saved", "rating", "source", "cost_usd", "tokens"]];
  state.entries.forEach((e) => rows.push([e.date, providerById(e.provider).name, e.task, e.project || "", e.minutes, e.rating, e.source, e.cost == null ? "" : e.cost, e.tokens == null ? "" : e.tokens]));
  const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
  download(PRODUCT.slug + "-activity.csv", csv, "text/csv");
  toast("CSV exported.");
});
$("#importFile").addEventListener("change", (ev) => {
  const file = ev.target.files[0]; if (!file) return;
  file.text().then((text) => {
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.providers) || !Array.isArray(parsed.entries)) throw new Error("bad file");
    state = parsed; save(); fillProviderSelects(); renderAll(); toast("Backup imported.");
  }).catch(() => toast("Import failed. Please choose a valid backup JSON file."));
  ev.target.value = "";
});

/* Optional encrypted sync. Passphrase never leaves this device.
   Key derivation: PBKDF2 SHA-256. Encryption: AES-GCM with random salt and IV. */
const enc = new TextEncoder(); const dec = new TextDecoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function deriveKey(pass, salt) {
  const material = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
    material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function encryptState(pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pass, salt);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(state)));
  return JSON.stringify({ v: 1, app: PRODUCT.slug, salt: b64(salt), iv: b64(iv), data: b64(cipher) });
}
async function decryptState(pass, payloadText) {
  const payload = JSON.parse(payloadText);
  const key = await deriveKey(pass, unb64(payload.salt));
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(payload.iv) }, key, unb64(payload.data));
  return JSON.parse(dec.decode(plain));
}
function syncInputs() {
  const endpoint = $("#syncEndpoint").value.trim().replace(/\/+$/, "");
  const pass = $("#syncPass").value;
  if (!endpoint) throw new Error("Enter your worker endpoint URL first.");
  if (!/^https:\/\//.test(endpoint)) throw new Error("Endpoint must start with https://");
  if (pass.length < 10) throw new Error("Use a sync passphrase of at least 10 characters.");
  localStorage.setItem(SYNC_ENDPOINT_KEY, endpoint);
  return { endpoint, pass };
}
function setSyncStatus(text, ok) {
  const el = $("#syncStatus"); el.textContent = text;
  el.className = "pill " + (ok ? "pill-green" : "pill-amber");
  $("#sideMode").textContent = ok ? "Sync configured" : "Local mode";
}
async function syncCall(action) {
  const msg = $("#syncMsg");
  try {
    const { endpoint, pass } = syncInputs();
    if (action === "test") {
      const res = await fetch(endpoint + "/health");
      if (!res.ok) throw new Error("Health check failed with status " + res.status);
      setSyncStatus("Worker reachable", true);
      msg.textContent = "Connection works. Push to upload encrypted data, or pull on another device with the same passphrase.";
      toast("Sync worker reachable.");
      return;
    }
    const id = await sha256Hex(PRODUCT.slug + ":" + pass);
    if (action === "push") {
      const payload = await encryptState(pass);
      const res = await fetch(endpoint + "/sync/" + id, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload, updatedAt: Date.now() })
      });
      if (!res.ok) throw new Error("Push failed with status " + res.status);
      setSyncStatus("Synced, encrypted", true);
      msg.textContent = "Encrypted data pushed at " + new Date().toLocaleString() + ". Server stores ciphertext only.";
      toast("Encrypted sync push done.");
    } else {
      const res = await fetch(endpoint + "/sync/" + id);
      if (res.status === 404) throw new Error("No synced data found for this passphrase yet. Push from your main device first.");
      if (!res.ok) throw new Error("Pull failed with status " + res.status);
      const body = await res.json();
      const restored = await decryptState(pass, body.payload);
      if (!restored || !Array.isArray(restored.providers) || !Array.isArray(restored.entries)) throw new Error("Synced data format is not valid.");
      if (!confirm("Pull will replace local data on this device. Continue?")) return;
      state = restored; save(); fillProviderSelects(); renderAll();
      setSyncStatus("Synced, encrypted", true);
      msg.textContent = "Data pulled and decrypted on this device.";
      toast("Sync pull done.");
    }
  } catch (err) {
    setSyncStatus("Local mode, not connected", false);
    msg.textContent = err.message || "Sync failed. Check endpoint, passphrase and worker deploy.";
    toast(msg.textContent);
  }
}
$("#syncTest").addEventListener("click", () => syncCall("test"));
$("#syncPush").addEventListener("click", () => syncCall("push"));
$("#syncPull").addEventListener("click", () => syncCall("pull"));
const savedEndpoint = localStorage.getItem(SYNC_ENDPOINT_KEY);
if (savedEndpoint) $("#syncEndpoint").value = savedEndpoint;

applyProductName();
fillProviderSelects();
renderAll();
