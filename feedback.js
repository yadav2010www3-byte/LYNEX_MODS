import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getFirestore, collection, addDoc, getDocs, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const form = document.getElementById("feedbackForm");
const nameInput = document.getElementById("displayName");
const anonymousInput = document.getElementById("anonymous");
const ratingInput = document.getElementById("rating");
const starButtons = document.querySelectorAll("#starRating button");
const ratingText = document.getElementById("ratingText");

const ratingLabels = {
  1: "Poor",
  2: "Needs improvement",
  3: "Good",
  4: "Very good",
  5: "Excellent"
};

starButtons.forEach(button => {
  button.addEventListener("click", () => {
    const selectedRating = Number(button.dataset.rating);

    ratingInput.value = selectedRating;
    ratingText.textContent = `${selectedRating} Star${selectedRating > 1 ? "s" : ""} — ${ratingLabels[selectedRating]}`;

    starButtons.forEach(star => {
      const starNumber = Number(star.dataset.rating);
      star.classList.toggle("active", starNumber <= selectedRating);
      star.setAttribute("aria-pressed", String(starNumber === selectedRating));
    });
  });
});
const messageInput = document.getElementById("message");
const submitButton = document.getElementById("submitFeedback");
const statusBox = document.getElementById("feedbackStatus");
const list = document.getElementById("feedbackList");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

anonymousInput.addEventListener("change", () => {
  nameInput.disabled = anonymousInput.checked;
  if (anonymousInput.checked) nameInput.value = "";
});

function formatDate(timestamp) {
  if (!timestamp || typeof timestamp.toDate !== "function") return "Just now";
  return timestamp.toDate().toLocaleDateString();
}

async function loadFeedback() {
  try {
    const snapshot = await getDocs(query(collection(db, "feedback"), orderBy("createdAt", "desc")));
    const reviews = snapshot.docs.map(doc => doc.data());

    document.getElementById("totalReviews").textContent = String(reviews.length);
    const average = reviews.length
      ? reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / reviews.length
      : 0;
    document.getElementById("averageRating").textContent = reviews.length ? `${average.toFixed(1)} / 5` : "—";

    if (!reviews.length) {
      list.innerHTML = '<p class="feedback-muted">No feedback yet. Be the first to share your review!</p>';
      return;
    }

    list.innerHTML = reviews.map(item => {
      const displayName = item.anonymous ? "Anonymous" : (item.displayName || "Visitor");
      const rating = Math.max(0, Math.min(5, Number(item.rating) || 0));
      return `<article class="feedback-item">
        <div class="feedback-item-top">
          <strong>${escapeHTML(displayName)}</strong>
          <span class="feedback-stars" aria-label="${rating} out of 5 stars">${"★".repeat(rating)}${"☆".repeat(5-rating)}</span>
        </div>
        <p class="feedback-message">${escapeHTML(item.message || "")}</p>
        <small class="feedback-muted">${escapeHTML(formatDate(item.createdAt))}</small>
      </article>`;
    }).join("");
  } catch (error) {
    console.error(error);
    list.innerHTML = '<p class="feedback-muted">Could not load feedback. Please check the Firestore setup and rules.</p>';
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const anonymous = anonymousInput.checked;
  const displayName = anonymous ? "Anonymous" : nameInput.value.trim();
  const rating = Number(ratingInput.value);
  const message = messageInput.value.trim();

  if (!anonymous && displayName.length < 2) {
    statusBox.textContent = "Enter a name (at least 2 characters) or choose Anonymous.";
    return;
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    statusBox.textContent = "Please select a rating from 1 to 5.";
    return;
  }
  if (message.length < 2 || message.length > 500) {
    statusBox.textContent = "Feedback must be between 2 and 500 characters.";
    return;
  }

  submitButton.disabled = true;
  statusBox.textContent = "Submitting…";
  try {
    await addDoc(collection(db, "feedback"), {
      displayName,
      anonymous,
      rating,
      message,
      createdAt: serverTimestamp()
    });
    form.reset();
nameInput.disabled = false;

starButtons.forEach(star => {
  star.classList.remove("active");
  star.setAttribute("aria-pressed", "false");
});

ratingText.textContent = "Select your rating";

statusBox.textContent = "Thank you! Your feedback is now public.";
    await loadFeedback();
  } catch (error) {
    console.error(error);
    statusBox.textContent = "Could not submit. Please check your internet connection and Firestore Rules.";
  } finally {
    submitButton.disabled = false;
  }
});

loadFeedback();
