
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { firebaseConfig, ADMIN_EMAIL } from "./firebase-config.js";

const $ = id => document.getElementById(id);

const loginPanel = $("loginPanel");
const dashboard = $("dashboard");

let auth, db, currentUser, items = [], feedbackItems = [];

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

function setStatus(id, message, error = false) {
  $(id).textContent = message;
  $(id).classList.toggle("error", error);
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function resetForm() {
  $("liveryForm").reset();
  $("editingId").value = "";
  $("formTitle").textContent = "Add a Livery";
  $("saveButton").textContent = "Publish Livery";
  $("cancelEdit").hidden = true;
}

const app = initializeApp(firebaseConfig);
auth = getAuth(app);
db = getFirestore(app);

$("googleLogin").addEventListener("click", async () => {
  try {
    setStatus("loginStatus", "Opening Google sign-in...");
    await signInWithPopup(auth, provider);
  } catch (error) {
    setStatus("loginStatus", error.message, true);
  }
});

$("logout").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async user => {
  currentUser = user;

  if (
    user &&
    user.email &&
    user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  ) {
    loginPanel.hidden = true;
    dashboard.hidden = false;
    $("signedInAs").textContent = `Signed in as ${user.email}`;

    await loadItems();
    await loadFeedback();
  } else {
    dashboard.hidden = true;
    loginPanel.hidden = false;

    if (user) {
      setStatus("loginStatus", "Unauthorized Google account.", true);
      await signOut(auth);
    }
  }
});

// LIVERY MANAGEMENT

async function loadItems() {
  try {
    const result = await getDocs(
      query(collection(db, "liveries"), orderBy("createdAt", "desc"))
    );

    items = result.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    renderAdmin();
  } catch (error) {
    $("adminItems").textContent = "Load error: " + error.message;
  }
}

function renderAdmin() {
  $("adminItems").innerHTML = items.length
    ? items.map(item => `
      <article class="manage-row">
        ${item.imageUrl
          ? `<img src="${esc(item.imageUrl)}" alt="">`
          : `<div class="manage-placeholder">BUS</div>`}
        <div class="manage-info">
          <b>${esc(item.title)}</b>
          <span>${esc(item.description || "No description")}</span>
        </div>
        <div class="manage-actions">
          <button class="small-button" data-edit="${esc(item.id)}">Edit</button>
          <button class="small-button danger" data-delete="${esc(item.id)}">Delete</button>
        </div>
      </article>
    `).join("")
    : '<p class="muted">No liveries yet. Add your first one above.</p>';

  $("adminItems").querySelectorAll("[data-edit]").forEach(button => {
    button.addEventListener("click", () => startEdit(button.dataset.edit));
  });

  $("adminItems").querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", () => removeItem(button.dataset.delete));
  });
}

function startEdit(id) {
  const item = items.find(x => x.id === id);
  if (!item) return;

  $("editingId").value = id;
  $("title").value = item.title || "";
  $("description").value = item.description || "";
  $("imageUrl").value = item.imageUrl || "";
  $("downloadUrl").value = item.downloadUrl || "";

  $("formTitle").textContent = "Edit Livery";
  $("saveButton").textContent = "Save Changes";
  $("cancelEdit").hidden = false;

  $("liveryForm").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

$("cancelEdit").addEventListener("click", resetForm);

$("liveryForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) return;

  const title = $("title").value.trim();
  const description = $("description").value.trim();
  const imageUrl = $("imageUrl").value.trim();
  const downloadUrl = $("downloadUrl").value.trim();
  const id = $("editingId").value;

  if (!/^https?:\/\//i.test(downloadUrl)) {
    setStatus("formStatus", "Enter a valid download link.", true);
    return;
  }

  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    setStatus("formStatus", "Enter a valid image URL.", true);
    return;
  }

  $("saveButton").disabled = true;
  setStatus("formStatus", "Saving livery...");

  try {
    const data = {
      title,
      description,
      imageUrl,
      downloadUrl,
      updatedAt: serverTimestamp()
    };

    if (id) {
      await updateDoc(doc(db, "liveries", id), data);
    } else {
      await addDoc(collection(db, "liveries"), {
        ...data,
        createdAt: serverTimestamp()
      });
    }

    resetForm();
    setStatus("formStatus", "Livery saved successfully!");
    await loadItems();

  } catch (error) {
    setStatus("formStatus", error.message, true);
  } finally {
    $("saveButton").disabled = false;
  }
});

async function removeItem(id) {
  const item = items.find(x => x.id === id);

  if (!item || !confirm(`Delete "${item.title}"?`)) return;

  try {
    await deleteDoc(doc(db, "liveries", id));
    await loadItems();
  } catch (error) {
    alert("Delete failed: " + error.message);
  }
}

// FEEDBACK MANAGEMENT

function feedbackDate(timestamp) {
  if (!timestamp || typeof timestamp.toDate !== "function") {
    return "Date unavailable";
  }

  return timestamp.toDate().toLocaleDateString();
}

async function loadFeedback() {
  const container = $("feedbackAdminItems");

  try {
    const result = await getDocs(
      query(collection(db, "feedback"), orderBy("createdAt", "desc"))
    );

    feedbackItems = result.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    renderFeedback();

  } catch (error) {
    console.error(error);
    container.textContent = "Could not load feedback: " + error.message;
  }
}

function renderFeedback() {
  const container = $("feedbackAdminItems");

  if (!feedbackItems.length) {
    container.innerHTML = '<p class="muted">No feedback submitted yet.</p>';
    return;
  }

  container.innerHTML = feedbackItems.map(item => {
    const name = item.anonymous
      ? "Anonymous"
      : (item.displayName || "Visitor");

    const rating = Math.max(0, Math.min(5, Number(item.rating) || 0));

    return `
      <article class="feedback-admin-row">
        <div class="feedback-admin-top">
          <strong>${esc(name)}</strong>
          <span class="feedback-admin-stars">
            ${"★".repeat(rating)}${"☆".repeat(5 - rating)}
          </span>
        </div>

        <p class="feedback-admin-message">${esc(item.message || "")}</p>

        <div class="feedback-admin-top">
          <small class="muted">${esc(feedbackDate(item.createdAt))}</small>
          <button
            class="feedback-admin-delete"
            type="button"
            data-feedback-delete="${esc(item.id)}">
            Delete
          </button>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll("[data-feedback-delete]").forEach(button => {
    button.addEventListener("click", () => {
      removeFeedback(button.dataset.feedbackDelete);
    });
  });
}

async function removeFeedback(id) {
  const item = feedbackItems.find(x => x.id === id);
  if (!item) return;

  if (!confirm("Are you sure you want to delete this feedback?")) {
    return;
  }

  try {
    await deleteDoc(doc(db, "feedback", id));
    await loadFeedback();
    alert("Feedback deleted successfully!");
  } catch (error) {
    console.error(error);
    alert("Feedback delete failed: " + error.message);
  }
}
