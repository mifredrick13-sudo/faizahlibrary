// The public catalogue starts empty. Only books uploaded and published by an FDL administrator appear here.
let sampleBooks = [];

const bookShelves = document.getElementById("bookShelves");
const searchInput = document.getElementById("catalogueSearch");
const levelFilter = document.getElementById("levelFilter");
const subjectFilter = document.getElementById("subjectFilter");
const classFilter = document.getElementById("classFilter");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
let selectedLevel = "";
let selectedShelf = "";

function bookCard(book) {
  return `<article class="book-card">
    <div class="book-cover" style="background:${book.tone}">${book.cover ? `<img src="${escapeHTML(book.cover)}" alt="Cover of ${escapeHTML(book.title)}" loading="lazy">` : `<div class="cover-inner"><small>FAIZAH • OPEN SHELF</small><strong>${escapeHTML(book.title)}</strong><span>${escapeHTML(book.level.toUpperCase())} · ${escapeHTML(book.subject.toUpperCase())}</span></div>`}</div>
    <div class="book-card-info"><div class="book-tags"><span>${escapeHTML(book.level)}</span><span>${escapeHTML(book.className)}</span></div>
      <h3>${escapeHTML(book.title)}</h3><p>${escapeHTML(book.subject)} · ${escapeHTML(book.type)}</p>
      <div class="book-card-bottom"><span>${escapeHTML(book.license)} · ${escapeHTML(book.author)}</span><div class="book-actions"><button type="button" class="save-book" data-save="${book.id}" aria-label="Save ${escapeHTML(book.title)}">♡ Save</button><button type="button" class="read-book" data-read="${book.id}">Read here</button></div></div>
    </div></article>`;
}
function renderShelfNavigation() {
  const subjects = [...new Set(sampleBooks.map(book => book.subject))];
  document.getElementById("subjectShelfNav").innerHTML = `<button type="button" class="shelf-chip ${selectedShelf ? "" : "active"}" data-shelf="">All shelves <span>${sampleBooks.length}</span></button>` + subjects.map(subject => {
    const count = sampleBooks.filter(book => book.subject === subject).length;
    return `<button type="button" class="shelf-chip ${selectedShelf === subject ? "active" : ""}" data-shelf="${escapeHTML(subject)}">${escapeHTML(subject)} <span>${count}</span></button>`;
  }).join("");
}
function renderBooks() {
  const query = searchInput.value.trim().toLowerCase();
  const level = levelFilter.value || selectedLevel;
  const subject = subjectFilter.value || selectedShelf;
  const grade = classFilter.value;
  const filtered = sampleBooks.filter(book => {
    const text = [book.title, book.level, book.className, book.subject, book.author, book.type].join(" ").toLowerCase();
    return (!query || text.includes(query)) && (!level || book.level === level) && (!subject || book.subject === subject) && (!grade || book.classCode === grade);
  });
  const subjects = [...new Set(filtered.map(book => book.subject))];
  bookShelves.innerHTML = subjects.map(shelf => {
    const shelfBooks = filtered.filter(book => book.subject === shelf);
    return `<section class="subject-shelf"><div class="subject-shelf-heading"><div><span>FAIZAH SUBJECT SHELF</span><h3>${escapeHTML(shelf)}</h3></div><small>${shelfBooks.length} ${shelfBooks.length === 1 ? "book" : "books"}</small></div><div class="book-grid">${shelfBooks.map(bookCard).join("")}</div></section>`;
  }).join("");
  resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "book" : "books"} in the collection`;
  emptyState.hidden = filtered.length !== 0;
  renderShelfNavigation();
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 3200);
}
document.getElementById("levelGrid").addEventListener("click", event => {
  const card = event.target.closest("[data-level]");
  if (!card) return;
  selectedLevel = card.dataset.level === "all" ? "" : card.dataset.level;
  levelFilter.value = selectedLevel;
  document.querySelectorAll(".level-card").forEach(item => item.classList.toggle("active", item === card));
  document.getElementById("catalogue").scrollIntoView({behavior:"smooth"});
  renderBooks();
});
searchInput.addEventListener("input", renderBooks);
levelFilter.addEventListener("change", () => { selectedLevel = ""; document.querySelectorAll(".level-card").forEach(item => item.classList.remove("active")); renderBooks(); });
subjectFilter.addEventListener("change", () => { selectedShelf = ""; renderBooks(); });
classFilter.addEventListener("change", renderBooks);
document.getElementById("subjectShelfNav").addEventListener("click", event => {
  const button = event.target.closest("[data-shelf]");
  if (!button) return;
  selectedShelf = button.dataset.shelf;
  subjectFilter.value = selectedShelf;
  renderBooks();
});
document.getElementById("heroSearch").addEventListener("submit", event => {
  event.preventDefault();
  searchInput.value = document.getElementById("heroSearchInput").value;
  renderBooks();
  document.getElementById("catalogue").scrollIntoView({behavior:"smooth"});
});
const modal = document.getElementById("modalBackdrop");
let authMode = "register";
let supabaseClient = null;
const authConfig = window.FDL_SUPABASE_CONFIG || {};
const authConfigured = authConfig.url && authConfig.publishableKey &&
  authConfig.url.startsWith("https://") && !authConfig.url.includes("PASTE_YOUR_") &&
  !authConfig.publishableKey.includes("PASTE_YOUR_");
if (authConfigured && window.supabase?.createClient) {
  supabaseClient = window.supabase.createClient(authConfig.url, authConfig.publishableKey);
}
