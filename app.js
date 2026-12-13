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
function setAuthMode(mode) {
  authMode = mode;
  const registering = mode === "register";
  document.getElementById("modalTitle").textContent = registering ? "Join the library" : "Welcome back";
  document.getElementById("modalDescription").textContent = registering ? "Create your secure FAIZAH learner account." : "Sign in to continue your learning journey.";
  document.getElementById("fullNameField").hidden = !registering;
  document.getElementById("authFullName").required = registering;
  document.getElementById("authPassword").autocomplete = registering ? "new-password" : "current-password";
  document.getElementById("authSubmit").textContent = registering ? "Create account" : "Sign in";
  document.getElementById("authSwitchText").innerHTML = registering ? 'Already registered? <button type="button" class="text-button" id="authSwitch">Sign in</button>' : 'New to FAIZAH? <button type="button" class="text-button" id="authSwitch">Create an account</button>';
  document.getElementById("authForm").reset();
}
function openModal(mode) {
  setAuthMode(mode);
  if (!supabaseClient) showToast("Add your Supabase Project URL and publishable key in supabase-config.js first.");
  modal.hidden = false;
}
document.getElementById("loginBtn").onclick = () => openModal("login");
document.getElementById("registerBtn").onclick = () => openModal("register");
document.getElementById("modalClose").addEventListener("click", () => modal.hidden = true);
modal.addEventListener("click", event => { if (event.target === modal) modal.hidden = true; });
document.getElementById("authSwitchText").addEventListener("click", event => { if (event.target.id === "authSwitch") setAuthMode(authMode === "register" ? "login" : "register"); });
document.getElementById("authForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!supabaseClient) {
    showToast("Supabase is not configured yet. Add the Project URL and publishable key first.");
    return;
  }
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const fullName = document.getElementById("authFullName").value.trim();
  const submit = document.getElementById("authSubmit");
  submit.disabled = true;
  submit.textContent = authMode === "register" ? "Creating account…" : "Signing in…";
  try {
    let result;
    if (authMode === "register") {
      result = await supabaseClient.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
    } else {
      result = await supabaseClient.auth.signInWithPassword({ email, password });
    }
    if (result.error) throw result.error;
    if (authMode === "register" && !result.data.session) {
      showToast("Account created. Check your email for the confirmation link, then sign in.");
    } else {
      showToast(authMode === "register" ? "Your FAIZAH account is ready. Welcome!" : "You are signed in. Welcome back!");
    }
    modal.hidden = true;
    await refreshAuthUI();
  } catch (error) {
    showToast(error.message || "Authentication failed. Please try again.");
  } finally {
    submit.disabled = false;
    submit.textContent = authMode === "register" ? "Create account" : "Sign in";
  }
});
async function refreshAuthUI() {
  if (!supabaseClient) return;
  const { data: { user } } = await supabaseClient.auth.getUser();
  const loginButton = document.getElementById("loginBtn");
  const registerButton = document.getElementById("registerBtn");
  if (user) {
    loginButton.textContent = "My account";
    registerButton.textContent = "Sign out";
    registerButton.onclick = async () => {
      const { error } = await supabaseClient.auth.signOut();
      if (error) showToast(error.message); else { showToast("You have signed out."); await refreshAuthUI(); }
    };
    loginButton.onclick = () => showToast(`Signed in as ${user.email}`);
  } else {
    loginButton.textContent = "Log in";
    registerButton.textContent = "Create account";
    loginButton.onclick = () => openModal("login");
    registerButton.onclick = () => openModal("register");
  }
  if (typeof refreshAdminAccess === "function") await refreshAdminAccess(user || null);
}
if (supabaseClient) {
  refreshAuthUI();
  supabaseClient.auth.onAuthStateChange(() => refreshAuthUI());
}
document.getElementById("menuToggle").addEventListener("click", () => {
  const nav = document.getElementById("mainNav");
  const isOpen = nav.classList.toggle("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("mainNav").classList.remove("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
}));
document.getElementById("year").textContent = new Date().getFullYear();
renderBooks();


// FAIZAH learning tools: local-only preview interactions. No personal data is uploaded.
const savedKey = "fdl_saved_resources_v1";
function getSaved(){try{const saved=JSON.parse(localStorage.getItem(savedKey)||"[]");return Array.isArray(saved)?saved.map(String):[]}catch{return []}}
function updateStudentPanel(){const saved=getSaved();const summary=document.getElementById("learningSummary");const bar=document.getElementById("readingProgressBar");const label=document.getElementById("readingProgressLabel");if(!summary)return;summary.textContent=saved.length?`You have saved ${saved.length} resource${saved.length===1?"":"s"} on this device. Keep exploring and return to your favourites.`:"You have not saved any resources yet. Explore the library and start building your reading list.";bar.style.width=Math.min(saved.length*10,100)+"%";label.textContent=`${saved.length} resource${saved.length===1?"":"s"} saved on this device`;document.querySelectorAll("[data-save]").forEach(btn=>{const active=saved.includes(String(btn.dataset.save));btn.textContent=active?"♥ Saved":"♡ Save";btn.classList.toggle("is-saved",active)})}
function getBookPublicUrl(book){
  const cfg=window.FDL_SUPABASE_CONFIG||{};
  if(!cfg.url||!cfg.url.startsWith("https://")) return null;
  const bucket=cfg.booksBucket||"fdl-books";
  return `${cfg.url.replace(/\/$/,"")}/storage/v1/object/public/${encodeURIComponent(bucket)}/${book.url.split("/").map(encodeURIComponent).join("/")}`;
}
bookShelves.addEventListener("click",event=>{const readBtn=event.target.closest("[data-read]");if(readBtn){const book=sampleBooks.find(item=>String(item.id)===String(readBtn.dataset.read));if(book){const pdfUrl=getBookPublicUrl(book);if(!pdfUrl){showToast("Book storage is not configured yet.");return;}document.getElementById("bookReaderTitle").textContent=book.title;document.getElementById("bookReaderFrame").src=pdfUrl;document.getElementById("bookReaderDownload").dataset.url=pdfUrl;document.getElementById("bookReaderDownload").dataset.filename=book.url.split("/").pop();document.getElementById("bookReaderBackdrop").hidden=false;}return;}const btn=event.target.closest("[data-save]");if(!btn)return;const id=String(btn.dataset.save);let saved=getSaved();saved=saved.includes(id)?saved.filter(item=>item!==id):[...saved,id];localStorage.setItem(savedKey,JSON.stringify(saved));updateStudentPanel();showToast(saved.includes(id)?"Resource saved on this device.":"Resource removed from your saved list.")});
document.getElementById("bookReaderDownload").addEventListener("click",async event=>{event.preventDefault();const link=event.currentTarget,url=link.dataset.url;if(!url){showToast("Open a textbook first.");return;}const old=link.textContent;link.textContent="Preparing PDF…";try{const response=await fetch(url);if(!response.ok)throw new Error("The PDF could not be retrieved.");const blob=await response.blob();const objectUrl=URL.createObjectURL(blob);const a=document.createElement("a");a.href=objectUrl;a.download=link.dataset.filename||"faizah-textbook.pdf";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);}catch(error){showToast("Download failed. Please check that the PDF has been uploaded to FAIZAH Storage.");}finally{link.textContent=old;}});

// Live catalogue and private administrator book manager.
const ADMIN_BUCKET = (window.FDL_SUPABASE_CONFIG || {}).booksBucket || "fdl-books";
const adminSection = document.getElementById("adminLibrary");
const adminNavLink = document.getElementById("adminNavLink");
const adminStatus = document.getElementById("adminStatus");
const adminWorkspace = document.getElementById("adminWorkspace");
let currentAdminUser = null;
let adminLevels = [], adminSubjects = [], adminClasses = [], adminResources = [];
const fieldValue = (obj, names) => { for (const name of names) if (obj && obj[name] !== undefined && obj[name] !== null) return obj[name]; return ""; };
function publicStorageUrl(path) {
  const cfg = window.FDL_SUPABASE_CONFIG || {};
  if (!cfg.url || !path) return "";
  return `${cfg.url.replace(/\/$/, "")}/storage/v1/object/public/${encodeURIComponent(ADMIN_BUCKET)}/${String(path).split("/").map(encodeURIComponent).join("/")}`;
}
function safeFileName(name) { return String(name || "file").normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(-100) || "file"; }
async function loadLiveCatalogue() {
  if (!supabaseClient) {
    console.error("FAIZAH catalogue: Supabase client is not initialized.");
    resultCount.textContent = "Catalogue unavailable: Supabase connection is not initialized.";
    emptyState.hidden = false;
    return;
  }

  resultCount.textContent = "Loading published books...";

  try {
    const { data, error } = await supabaseClient
      .from("resources")
      .select("*")
      .eq("resource_type", "book")
      .eq("status", "published");

    if (error) throw error;

    const [levelsRes, subjectsRes, classesRes] = await Promise.all([
      supabaseClient.from("education_levels").select("*"),
      supabaseClient.from("subjects").select("*"),
      supabaseClient.from("classes").select("*")
    ]);

    if (levelsRes.error) console.warn("FAIZAH education levels could not load:", levelsRes.error.message);
    if (subjectsRes.error) console.warn("FAIZAH subjects could not load:", subjectsRes.error.message);
    if (classesRes.error) console.warn("FAIZAH classes could not load:", classesRes.error.message);

    const levels = levelsRes.data || [];
    const subjects = subjectsRes.data || [];
    const classes = classesRes.data || [];
    const byId = (items, id) => items.find(item => String(item.id) === String(id));

    sampleBooks = (data || []).map(row => {
      const levelRow = byId(levels, row.level_id);
      const subjectRow = byId(subjects, row.subject_id);
      const classRow = byId(classes, row.class_id);
      const level = fieldValue(levelRow, ["name", "title"]) || "Other";
      const subject = fieldValue(subjectRow, ["name", "title"]) || "General";
      const className = fieldValue(classRow, ["name", "title"]) ||
        (level === "Primary" || level === "Secondary" ? "All classes" : "Subject shelf");
      const storagePath = row.storage_path || "";

      return {
        id: row.id,
        title: row.title,
        level,
        className,
        classCode: className,
        subject,
        author: row.author || "",
        type: "Digital book",
        tone: "linear-gradient(135deg,#477b83,#244c5a)",
        description: row.description || "",
        url: storagePath,
        license: row.license_name || "Licence not specified",
        cover: row.cover_image_url || "",
        status: row.status
      };
    }).filter(book => book.url);

    const currentSubject = subjectFilter.value;
    const subjectNames = [...new Set(sampleBooks.map(book => book.subject))].sort();
    subjectFilter.innerHTML = '<option value="">All subjects</option>' +
      subjectNames.map(name => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join("");
    subjectFilter.value = subjectNames.includes(currentSubject) ? currentSubject : "";

    renderBooks();

    console.info("FAIZAH catalogue load complete:", {
      publishedRowsReturned: (data || []).length,
      booksWithStoragePaths: sampleBooks.length
    });

    if ((data || []).length > 0 && sampleBooks.length === 0) {
      resultCount.textContent = `Supabase returned ${(data || []).length} published book(s), but none had a storage path.`;
    }
  } catch (error) {
    console.error("FAIZAH catalogue loading failed:", error);
    sampleBooks = [];
    bookShelves.innerHTML = "";
    resultCount.textContent = `Catalogue error: ${error.message || "Unknown Supabase error"}`;
    emptyState.hidden = false;
  }
}
async function refreshAdminAccess(user) {
  currentAdminUser = user;
  adminSection.hidden = true;
  adminNavLink.hidden = true;
  adminWorkspace.hidden = true;
  if (!user || !supabaseClient) return;
  // Use the SECURITY DEFINER RPC so admin detection does not depend on
  // profiles table SELECT policies or cause recursive RLS policy checks.
  const { data: isAdmin, error } = await supabaseClient.rpc("fdl_is_admin");
  if (error) {
    console.warn("Admin role check failed:", error.message);
    adminStatus.textContent = `Could not verify administrator access: ${error.message}`;
    return;
  }
  if (isAdmin !== true) {
    adminStatus.textContent = "This account does not have administrator access.";
    return;
  }
  adminSection.hidden = false;
  adminNavLink.hidden = false;
  adminStatus.textContent = `Administrator access confirmed for ${user.email}.`;
  adminWorkspace.hidden = false;
  await loadAdminOptions();
  await loadAdminResources();
  if (typeof loadAdminContent === "function") await loadAdminContent();
}
async function loadAdminOptions() {
  // Load each curriculum table independently so one failed query does not
  // prevent the other dropdowns from being populated.
  const [levelsResult, subjectsResult, classesResult] = await Promise.all([
    supabaseClient.from("education_levels").select("id,name").order("sort_order", { ascending: true }),
    supabaseClient.from("subjects").select("id,name").order("name", { ascending: true }),
    supabaseClient.from("classes").select("id,level_id,name,sort_order").order("sort_order", { ascending: true })
  ]);

  const levelSelects = [
    { level: document.getElementById("adminLevel"), subject: document.getElementById("adminSubject"), classSelect: document.getElementById("adminClass"), classWrap: document.getElementById("adminClassWrap") },
    { level: document.getElementById("pastPaperLevel"), subject: document.getElementById("pastPaperSubject"), classSelect: document.getElementById("pastPaperClass"), classWrap: null }
  ].filter(form => form.level && form.subject && form.classSelect);

  if (levelsResult.error) {
    adminStatus.textContent = `Could not load education levels: ${levelsResult.error.message}`;
    return;
  }

  adminLevels = levelsResult.data || [];
  adminSubjects = subjectsResult.error ? [] : (subjectsResult.data || []);
  adminClasses = classesResult.error ? [] : (classesResult.data || []);

  // The licence/permission field is optional on both publishing forms.
  ["adminLicense", "pastPaperLicense"].forEach(id => {
    const field = document.getElementById(id);
    if (field) field.required = false;
  });

  // Subject is available in both forms, but remains optional so a resource
  // can still be saved if its subject is not yet in the curriculum list.
  ["adminSubject", "pastPaperSubject"].forEach(id => {
    const field = document.getElementById(id);
    if (field) field.required = false;
  });

  levelSelects.forEach(form => {
    form.level.required = true;
    form.level.innerHTML = '<option value="">Choose level</option>' + adminLevels.map(item =>
      `<option value="${escapeHTML(item.id)}">${escapeHTML(fieldValue(item, ["name", "title"]))}</option>`
    ).join("");

    const subjectPlaceholder = subjectsResult.error
      ? "Subjects unavailable — optional"
      : (adminSubjects.length ? "Choose subject (optional)" : "No subjects configured — optional");
    form.subject.innerHTML = `<option value="">${subjectPlaceholder}</option>` + adminSubjects.map(item =>
      `<option value="${escapeHTML(item.id)}">${escapeHTML(fieldValue(item, ["name", "title"]))}</option>`
    ).join("");

    const classPlaceholder = form.classSelect.id === "pastPaperClass" ? "Not specified" : "No class / subject shelf";
    const renderClasses = () => {
      const selectedLevelId = form.level.value;
      // Current FAIZAH database uses classes.level_id. The fallback also
      // supports older installations that used education_level_id.
      const matchingClasses = adminClasses.filter(item =>
        String(item.level_id ?? item.education_level_id ?? "") === String(selectedLevelId)
      );
      form.classSelect.innerHTML = `<option value="">${classPlaceholder}</option>` + matchingClasses.map(item =>
        `<option value="${escapeHTML(item.id)}">${escapeHTML(fieldValue(item, ["name", "title"]))}</option>`
      ).join("");
    };

    const updateForLevel = () => {
      const selected = adminLevels.find(item => String(item.id) === String(form.level.value));
      const levelName = String(fieldValue(selected, ["name", "title"])).toLowerCase();
      const hasClasses = levelName.includes("primary") || levelName.includes("secondary");
      if (form.classWrap) form.classWrap.hidden = !hasClasses;
      renderClasses();
    };

    form.level.addEventListener("change", updateForLevel);
    updateForLevel();
  });

  const problems = [];
  if (subjectsResult.error) problems.push(`subjects: ${subjectsResult.error.message}`);
  if (classesResult.error) problems.push(`classes: ${classesResult.error.message}`);
  adminStatus.textContent = problems.length
    ? `Curriculum loaded with an issue — ${problems.join("; ")}`
    : `Administrator access confirmed for ${currentAdminUser?.email || "this account"}. Curriculum options loaded.`;
}

function resetAdminForm(){document.getElementById("adminBookForm").reset();document.getElementById("adminBookId").value="";document.getElementById("adminFormTitle").textContent="Upload a new book";document.getElementById("adminSaveBtn").textContent="Upload book";document.getElementById("adminCancelEdit").hidden=true;}
async function loadAdminResources(){
  const target=document.getElementById("adminBookRows");target.textContent="Loading…";
  const {data,error}=await supabaseClient.from("resources").select("*").eq("resource_type","book").order("created_at",{ascending:false});
  if(error){target.textContent=`Could not load books: ${error.message}`;return;}
  adminResources=data||[];
  if(!adminResources.length){target.textContent="No books uploaded yet. Add your first book using the form.";return;}
  target.innerHTML=adminResources.map(book=>`<article class="admin-book-row"><strong>${escapeHTML(book.title)}</strong><small>${escapeHTML(book.status)} · ${escapeHTML(book.author||"Author not supplied")}</small><div class="admin-row-actions"><button type="button" data-edit-resource="${escapeHTML(book.id)}">Edit</button><button type="button" data-toggle-resource="${escapeHTML(book.id)}">${book.status==="published"?"Unpublish":"Publish"}</button><button type="button" data-delete-resource="${escapeHTML(book.id)}">Delete</button></div></article>`).join("");
}
function editAdminResource(id){
  const b=adminResources.find(x=>String(x.id)===String(id));if(!b)return;
  document.getElementById("adminBookId").value=b.id;
  document.getElementById("adminTitle").value=b.title||"";document.getElementById("adminAuthor").value=b.author||"";document.getElementById("adminPublisher").value=b.publisher||"";document.getElementById("adminDescription").value=b.description||"";
  document.getElementById("adminLevel").value=b.level_id||"";document.getElementById("adminLevel").dispatchEvent(new Event("change"));document.getElementById("adminSubject").value=b.subject_id||"";document.getElementById("adminClass").value=b.class_id||"";
  document.getElementById("adminLicense").value=b.license_name||"";document.getElementById("adminLicenseUrl").value=b.license_url||"";document.getElementById("adminAttribution").value=b.attribution||"";document.getElementById("adminPublish").checked=b.status==="published";
  document.getElementById("adminFormTitle").textContent="Edit book details";document.getElementById("adminSaveBtn").textContent="Save changes";document.getElementById("adminCancelEdit").hidden=false;document.getElementById("adminLibrary").scrollIntoView({behavior:"smooth"});
}
document.getElementById("adminBookForm").addEventListener("submit",async event=>{
  event.preventDefault();if(!currentAdminUser){showToast("Sign in with an administrator account first.");return;}
  const save=document.getElementById("adminSaveBtn"),pdf=document.getElementById("adminPdf").files[0],cover=document.getElementById("adminCover").files[0],editingId=document.getElementById("adminBookId").value;
  if(!editingId&&!pdf){showToast("Please choose a PDF book file.");return;}
  if(pdf&&pdf.type!=="application/pdf"&&!pdf.name.toLowerCase().endsWith(".pdf")){showToast("Please upload a PDF file.");return;}
  const levelId=document.getElementById("adminLevel").value,subjectId=document.getElementById("adminSubject").value;
  if(!levelId){showToast("Please choose an education level.");return;}
  save.disabled=true;save.textContent="Saving…";
  let uploadedPdfPath="",uploadedCoverPath="";
  try{
    if(pdf){uploadedPdfPath=`books/${crypto.randomUUID()}-${safeFileName(pdf.name)}`;const up=await supabaseClient.storage.from(ADMIN_BUCKET).upload(uploadedPdfPath,pdf,{contentType:"application/pdf",upsert:false});if(up.error)throw up.error;}
    let coverUrl=editingId?(adminResources.find(x=>String(x.id)===editingId)?.cover_image_url||null):null;
    if(cover){uploadedCoverPath=`covers/${crypto.randomUUID()}-${safeFileName(cover.name)}`;const up=await supabaseClient.storage.from(ADMIN_BUCKET).upload(uploadedCoverPath,cover,{contentType:cover.type||"image/jpeg",upsert:false});if(up.error)throw up.error;coverUrl=publicStorageUrl(uploadedCoverPath);}
    const payload={title:document.getElementById("adminTitle").value.trim(),description:document.getElementById("adminDescription").value.trim()||null,resource_type:"book",level_id:levelId,class_id:document.getElementById("adminClass").value||null,subject_id:subjectId||null,author:document.getElementById("adminAuthor").value.trim()||null,publisher:document.getElementById("adminPublisher").value.trim()||null,cover_image_url:coverUrl,license_name:document.getElementById("adminLicense").value.trim()||"Not specified",license_url:document.getElementById("adminLicenseUrl").value.trim()||null,attribution:document.getElementById("adminAttribution").value.trim()||null,status:document.getElementById("adminPublish").checked?"published":"draft",created_by:currentAdminUser.id};
    if(uploadedPdfPath)payload.storage_path=uploadedPdfPath;
    let result;if(editingId)result=await supabaseClient.from("resources").update(payload).eq("id",editingId);else result=await supabaseClient.from("resources").insert(payload);
    if(result.error)throw result.error;
    showToast(editingId?"Book details updated.":"Book uploaded successfully.");resetAdminForm();await loadAdminResources();await loadLiveCatalogue();
  }catch(error){if(uploadedPdfPath)await supabaseClient.storage.from(ADMIN_BUCKET).remove([uploadedPdfPath]);if(uploadedCoverPath)await supabaseClient.storage.from(ADMIN_BUCKET).remove([uploadedCoverPath]);showToast(`Upload not completed: ${error.message||"Please check your database and Storage permissions."}`);}
  finally{save.disabled=false;save.textContent=editingId?"Save changes":"Upload book";}
});
document.getElementById("adminCancelEdit").addEventListener("click",resetAdminForm);
document.getElementById("adminRefresh").addEventListener("click",loadAdminResources);
document.getElementById("adminBookRows").addEventListener("click",async event=>{
  const edit=event.target.closest("[data-edit-resource]"),toggle=event.target.closest("[data-toggle-resource]"),del=event.target.closest("[data-delete-resource]");
  if(edit){editAdminResource(edit.dataset.editResource);return;}
  if(toggle){const book=adminResources.find(x=>String(x.id)===toggle.dataset.toggleResource);if(!book)return;const next=book.status==="published"?"draft":"published";const {error}=await supabaseClient.from("resources").update({status:next}).eq("id",book.id);if(error)showToast(error.message);else{showToast(next==="published"?"Book published.":"Book unpublished.");await loadAdminResources();await loadLiveCatalogue();}return;}
  if(del){const book=adminResources.find(x=>String(x.id)===del.dataset.deleteResource);if(!book||!confirm(`Delete “${book.title}”? This cannot be undone.`))return;const {error}=await supabaseClient.from("resources").delete().eq("id",book.id);if(error){showToast(error.message);return;}const paths=[book.storage_path].filter(Boolean);if(paths.length)await supabaseClient.storage.from(ADMIN_BUCKET).remove(paths);showToast("Book record deleted.");await loadAdminResources();await loadLiveCatalogue();}
});
if(supabaseClient){loadLiveCatalogue();supabaseClient.auth.getSession().then(({data})=>refreshAdminAccess(data.session?.user||null));}

document.getElementById("clearProgressBtn")?.addEventListener("click",()=>{localStorage.removeItem(savedKey);updateStudentPanel();showToast("Local saved-resource list cleared.")});

const quiz=[
 {q:"Which process do green plants use to make their food?",a:["Respiration","Photosynthesis","Evaporation","Digestion"],correct:1,why:"Photosynthesis uses light energy to help plants make glucose from carbon dioxide and water."},
 {q:"What is the value of 3/4 + 1/4?",a:["1/2","3/8","1","4/8"],correct:2,why:"The denominators are the same, so add the numerators: 3/4 + 1/4 = 4/4 = 1."},
 {q:"Which part of a plant mainly absorbs water from the soil?",a:["Flower","Leaf","Root","Fruit"],correct:2,why:"Roots absorb water and dissolved mineral nutrients from the soil."}
];let quizIndex=0,quizScore=0,quizAnswered=false;
function renderQuiz(){const item=quiz[quizIndex];document.getElementById("quizCounter").textContent=`Question ${quizIndex+1} of ${quiz.length}`;document.getElementById("quizQuestion").textContent=item.q;document.getElementById("quizOptions").innerHTML=item.a.map((answer,i)=>`<button type="button" class="quiz-option" data-answer="${i}">${String.fromCharCode(65+i)}. ${answer}</button>`).join("");document.getElementById("quizFeedback").textContent="";document.getElementById("quizNext").disabled=true;document.getElementById("quizNext").textContent=quizIndex===quiz.length-1?"See score":"Next question";quizAnswered=false}
document.getElementById("quizOptions").addEventListener("click",event=>{const btn=event.target.closest("[data-answer]");if(!btn||quizAnswered)return;quizAnswered=true;const selected=Number(btn.dataset.answer),item=quiz[quizIndex];document.querySelectorAll(".quiz-option").forEach((option,i)=>{option.disabled=true;if(i===item.correct)option.classList.add("correct");if(i===selected&&selected!==item.correct)option.classList.add("incorrect")});if(selected===item.correct)quizScore++;document.getElementById("quizFeedback").textContent=(selected===item.correct?"Correct! ":"Not quite. ")+item.why;document.getElementById("quizNext").disabled=false});
document.getElementById("quizNext").addEventListener("click",()=>{if(!quizAnswered)return;if(quizIndex<quiz.length-1){quizIndex++;renderQuiz()}else{document.getElementById("quizQuestion").textContent=`You scored ${quizScore} out of ${quiz.length}.`;document.getElementById("quizOptions").innerHTML="";document.getElementById("quizFeedback").textContent="Well done for practising. Restart to try again.";document.getElementById("quizNext").disabled=true;document.getElementById("quizCounter").textContent="Quiz complete"}});
document.getElementById("quizReset").addEventListener("click",()=>{quizIndex=0;quizScore=0;renderQuiz()});

// Original starter activities written for this project; they are not official exam papers.
const materials={
 fractions:{title:"Fractions: quick revision",html:"<p><strong>Remember:</strong> equivalent fractions have the same value. To add fractions with the same denominator, add the numerators and keep the denominator.</p><ol><li>Simplify 6/8.</li><li>Calculate 2/7 + 3/7.</li><li>Write an equivalent fraction to 1/2 with denominator 10.</li><li>A learner reads 3/10 of a book on Monday and 4/10 on Tuesday. What fraction has been read altogether?</li></ol><p><strong>Answers:</strong> 1) 3/4 · 2) 5/7 · 3) 5/10 · 4) 7/10.</p>"},
 living:{title:"Living things: key ideas",html:"<p>Living organisms carry out life processes such as nutrition, respiration, growth, excretion, movement, sensitivity and reproduction.</p><ol><li>What is the basic structural unit of living organisms?</li><li>Name two structures found in plant cells that are not usually found in animal cells.</li><li>Why do organisms need energy?</li></ol><p><strong>Suggested answers:</strong> 1) The cell. 2) Cell wall and chloroplasts. 3) For life processes such as growth, movement and repair.</p>"},
 reading:{title:"Reading comprehension",html:"<p><strong>Passage:</strong> A school garden can be a living classroom. Learners can observe how seeds germinate, measure plant growth and discover why healthy soil and water matter. Working together also teaches responsibility and cooperation.</p><ol><li>Why is a school garden described as a living classroom?</li><li>Name two activities learners can do in the garden.</li><li>What values can group gardening encourage?</li><li>Find a word in the passage that means ‘begin to grow’.</li></ol><p><strong>Suggested answers:</strong> 1) Learners observe real processes. 2) Observe germination and measure growth. 3) Responsibility and cooperation. 4) Germinate.</p>"}
};const contentModal=document.getElementById("contentModal");document.querySelectorAll("[data-material]").forEach(btn=>btn.addEventListener("click",()=>{const item=materials[btn.dataset.material];document.getElementById("contentModalTitle").textContent=item.title;document.getElementById("contentModalBody").innerHTML=item.html;contentModal.hidden=false}));document.getElementById("contentModalClose").addEventListener("click",()=>contentModal.hidden=true);contentModal.addEventListener("click",event=>{if(event.target===contentModal)contentModal.hidden=true});document.getElementById("printMaterial").addEventListener("click",()=>window.print());

document.getElementById("teacherForm").addEventListener("submit",event=>{event.preventDefault();event.target.reset();showToast("Preview only: suggestion was not sent. Submission service is not connected yet.")});
document.getElementById("assistantForm").addEventListener("submit",event=>{event.preventDefault();const topic=document.getElementById("assistantTopic").value.trim().toLowerCase();let answer="Start by writing down what you already know about this topic. Break it into three small questions, read a trusted textbook section, then explain the idea in your own words. Finish with five practice questions.";if(topic.includes("photo")||topic.includes("plant"))answer="For photosynthesis, learn the inputs (light, water and carbon dioxide), the outputs (glucose and oxygen), and the role of chlorophyll. Draw and label the process, then explain it without looking at your notes.";else if(topic.includes("fraction")||topic.includes("math"))answer="For mathematics, write the rule, work through one example slowly, then solve three similar problems. Check each step and explain why you used that operation.";else if(topic.includes("essay")||topic.includes("english")||topic.includes("writing"))answer="For essay writing, plan a clear introduction, organise one main idea per paragraph, support each point with evidence or examples, and finish with a conclusion that answers the question.";document.getElementById("assistantReply").textContent=answer});
updateStudentPanel();renderQuiz();
