import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const cards = document.getElementById("downloadCards");
const search = document.getElementById("searchInput");
const empty = document.getElementById("emptyState");
document.getElementById("year").textContent = new Date().getFullYear();
let items = [];

function esc(s="") { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function validLink(s="") { try { const u = new URL(s); return ["https:","http:"].includes(u.protocol) ? esc(u.href) : "#"; } catch { return "#"; } }

function render() {
  const q = search.value.trim().toLowerCase();
  const visible = items.filter(x => `${x.title} ${x.description || ""}`.toLowerCase().includes(q));
  cards.innerHTML = visible.map((x,i) => `<article class="download-card">
    <div class="card-art">${x.imageUrl ? `<img src="${esc(x.imageUrl)}" alt="${esc(x.title)} preview" loading="lazy">` : `<div class="mini-bus">🚌</div>`}
    <span class="card-number">LYNEX / ${String(i+1).padStart(2,"0")}</span><span class="card-type">LIVERY</span></div>
    <div class="card-content"><h3>${esc(x.title)}</h3><p>${esc(x.description || "Bus Simulator Kerala livery.")}</p>
    <div class="card-bottom"><span class="file-label">BUS LIVERY</span><a class="download-link" href="${validLink(x.downloadUrl)}" target="_blank" rel="noopener noreferrer">DOWNLOAD ↗</a></div></div></article>`).join("");
  document.getElementById("itemCount").textContent = String(items.length).padStart(2,"0");
  empty.hidden = visible.length > 0;
  if (!items.length) cards.innerHTML = '<p class="loading">No liveries published yet. Check back soon.</p>';
}
search.addEventListener("input", render);
try {
  if (firebaseConfig.apiKey.startsWith("PASTE_")) throw new Error("Firebase setup is not finished yet.");
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const snap = await getDocs(query(collection(db,"liveries"), orderBy("createdAt","desc")));
  items = snap.docs.map(d => ({id:d.id,...d.data()}));
  render();
} catch (err) {
  cards.innerHTML = `<p class="loading">Liveries are not available yet. The site owner needs to finish Firebase setup. (${esc(err.message)})</p>`;
  document.getElementById("itemCount").textContent = "00";
}
