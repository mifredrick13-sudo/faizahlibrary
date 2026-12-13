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
function getSaved(){try{return JSON.parse(localStorage.getItem(savedKey)||"[]")}catch{return []}}
function updateStudentPanel(){const saved=getSaved();const summary=document.getElementById("learningSummary");const bar=document.getElementById("readingProgressBar");const label=document.getElementById("readingProgressLabel");if(!summary)return;summary.textContent=saved.length?`You have saved ${saved.length} resource${saved.length===1?"":"s"} on this device. Keep exploring and return to your favourites.`:"You have not saved any resources yet. Explore the library and start building your reading list.";bar.style.width=Math.min(saved.length*10,100)+"%";label.textContent=`${saved.length} resource${saved.length===1?"":"s"} saved on this device`;document.querySelectorAll("[data-save]").forEach(btn=>{const active=saved.includes(Number(btn.dataset.save));btn.textContent=active?"♥ Saved":"♡ Save";btn.classList.toggle("is-saved",active)})}
function getBookPublicUrl(book){
  const cfg=window.FDL_SUPABASE_CONFIG||{};
  if(!cfg.url||!cfg.url.startsWith("https://")) return null;
  const bucket=cfg.booksBucket||"fdl-books";
  return `${cfg.url.replace(/\/$/,"")}/storage/v1/object/public/${encodeURIComponent(bucket)}/${book.url.split("/").map(encodeURIComponent).join("/")}`;
}
bookShelves.addEventListener("click",event=>{const readBtn=event.target.closest("[data-read]");if(readBtn){const book=sampleBooks.find(item=>item.id===Number(readBtn.dataset.read));if(book){const pdfUrl=getBookPublicUrl(book);if(!pdfUrl){showToast("Book storage is not configured yet.");return;}document.getElementById("bookReaderTitle").textContent=book.title;document.getElementById("bookReaderFrame").src=pdfUrl;document.getElementById("bookReaderDownload").dataset.url=pdfUrl;document.getElementById("bookReaderDownload").dataset.filename=book.url.split("/").pop();document.getElementById("bookReaderBackdrop").hidden=false;}return;}const btn=event.target.closest("[data-save]");if(!btn)return;const id=Number(btn.dataset.save);let saved=getSaved();saved=saved.includes(id)?saved.filter(item=>item!==id):[...saved,id];localStorage.setItem(savedKey,JSON.stringify(saved));updateStudentPanel();showToast(saved.includes(id)?"Resource saved on this device.":"Resource removed from your saved list.")});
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
  if (!supabaseClient) return;
  const { data, error } = await supabaseClient.from("resources").select("*").eq("resource_type", "book").eq("status", "published");
  if (error) { console.warn("FAIZAH catalogue could not load from Supabase:", error.message); return; }
  const [levelsRes, subjectsRes, classesRes] = await Promise.all([
    supabaseClient.from("education_levels").select("*"),
    supabaseClient.from("subjects").select("*"),
    supabaseClient.from("classes").select("*")
  ]);
  const levels = levelsRes.data || [], subjects = subjectsRes.data || [], classes = classesRes.data || [];
  const byId = (items,id) => items.find(item => String(item.id) === String(id));
  sampleBooks = (data || []).map(row => {
    const levelRow = byId(levels,row.level_id), subjectRow = byId(subjects,row.subject_id), classRow = byId(classes,row.class_id);
    const level = fieldValue(levelRow,["name","title"]) || "Other";
    const subject = fieldValue(subjectRow,["name","title"]) || "General";
    const className = fieldValue(classRow,["name","title"]) || (level === "Primary" || level === "Secondary" ? "All classes" : "Subject shelf");
    const storagePath = row.storage_path || "";
    return {id:row.id,title:row.title,level,className,classCode:className,subject,author:row.author || "",type:"Digital book",tone:"linear-gradient(135deg,#477b83,#244c5a)",description:row.description || "",url:storagePath,license:row.license_name || "Permission recorded",cover:row.cover_image_url || "",status:row.status};
  }).filter(book => book.url);
  const currentSubject = subjectFilter.value;
  const subjectNames = [...new Set(sampleBooks.map(book => book.subject))].sort();
  subjectFilter.innerHTML = '<option value="">All subjects</option>' + subjectNames.map(name => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join("");
  subjectFilter.value = subjectNames.includes(currentSubject) ? currentSubject : "";
  renderBooks();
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
}
async function loadAdminOptions() {
  const [l,s,c] = await Promise.all([
    supabaseClient.from("education_levels").select("*"),
    supabaseClient.from("subjects").select("*"),
    supabaseClient.from("classes").select("*")
  ]);
  if (l.error || s.error || c.error) { adminStatus.textContent = "Could not load education levels, subjects or classes. Check table read permissions."; return; }
  adminLevels=l.data||[]; adminSubjects=s.data||[]; adminClasses=c.data||[];
  const levelSelect=document.getElementById("adminLevel"), subjectSelect=document.getElementById("adminSubject"), classSelect=document.getElementById("adminClass");
  levelSelect.innerHTML='<option value="">Choose level</option>'+adminLevels.map(x=>`<option value="${escapeHTML(x.id)}">${escapeHTML(fieldValue(x,["name","title"]))}</option>`).join("");
  subjectSelect.innerHTML='<option value="">Choose subject</option>'+adminSubjects.map(x=>`<option value="${escapeHTML(x.id)}">${escapeHTML(fieldValue(x,["name","title"]))}</option>`).join("");
  classSelect.innerHTML='<option value="">No class / subject shelf</option>'+adminClasses.map(x=>`<option value="${escapeHTML(x.id)}">${escapeHTML(fieldValue(x,["name","title"]))}</option>`).join("");
  levelSelect.onchange=()=>{const selected=adminLevels.find(x=>String(x.id)===levelSelect.value);const name=String(fieldValue(selected,["name","title"])).toLowerCase();const applicable=name.includes("primary")||name.includes("secondary");document.getElementById("adminClassWrap").hidden=!applicable;classSelect.value="";};
  levelSelect.dispatchEvent(new Event("change"));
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
  if(!levelId||!subjectId){showToast("Choose an education level and subject.");return;}
  save.disabled=true;save.textContent="Saving…";
  let uploadedPdfPath="",uploadedCoverPath="";
  try{
    if(pdf){uploadedPdfPath=`books/${crypto.randomUUID()}-${safeFileName(pdf.name)}`;const up=await supabaseClient.storage.from(ADMIN_BUCKET).upload(uploadedPdfPath,pdf,{contentType:"application/pdf",upsert:false});if(up.error)throw up.error;}
    let coverUrl=editingId?(adminResources.find(x=>String(x.id)===editingId)?.cover_image_url||null):null;
    if(cover){uploadedCoverPath=`covers/${crypto.randomUUID()}-${safeFileName(cover.name)}`;const up=await supabaseClient.storage.from(ADMIN_BUCKET).upload(uploadedCoverPath,cover,{contentType:cover.type||"image/jpeg",upsert:false});if(up.error)throw up.error;coverUrl=publicStorageUrl(uploadedCoverPath);}
    const payload={title:document.getElementById("adminTitle").value.trim(),description:document.getElementById("adminDescription").value.trim()||null,resource_type:"book",level_id:levelId,class_id:document.getElementById("adminClass").value||null,subject_id:subjectId,author:document.getElementById("adminAuthor").value.trim()||null,publisher:document.getElementById("adminPublisher").value.trim()||null,cover_image_url:coverUrl,license_name:document.getElementById("adminLicense").value.trim(),license_url:document.getElementById("adminLicenseUrl").value.trim()||null,attribution:document.getElementById("adminAttribution").value.trim()||null,status:document.getElementById("adminPublish").checked?"published":"draft",created_by:currentAdminUser.id};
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


// FAIZAH multi-content publishing: books (existing), past papers (resources), and news (posts).
let adminPastPapers = [], adminNews = [];
const $id = id => document.getElementById(id);
function fillSelect(selectId, rows, placeholder, labelFn) {
  const el=$id(selectId); if(!el)return;
  el.innerHTML=`<option value="">${escapeHTML(placeholder)}</option>`+rows.map(x=>`<option value="${escapeHTML(x.id)}">${escapeHTML(labelFn(x))}</option>`).join("");
}
function fillPastPaperOptions(){
  fillSelect('pastPaperLevel',adminLevels,'Choose level',x=>fieldValue(x,['name','title']));
  fillSelect('pastPaperSubject',adminSubjects,'Choose subject',x=>fieldValue(x,['name','title']));
  fillSelect('pastPaperClass',adminClasses,'Not specified',x=>fieldValue(x,['name','title']));
}
async function loadAdminPastPapers(){
  const target=$id('adminPastPaperRows'); if(!target||!supabaseClient)return;
  target.textContent='Loading past papers…';
  const {data,error}=await supabaseClient.from('resources').select('*').eq('resource_type','past_paper').order('created_at',{ascending:false});
  if(error){target.textContent=`Could not load past papers: ${error.message}`;return;}
  adminPastPapers=data||[];
  target.innerHTML=adminPastPapers.length?adminPastPapers.map(x=>`<article class="admin-book-row"><strong>${escapeHTML(x.title)}</strong><small>${escapeHTML(x.exam_year||'Year not set')} · ${escapeHTML(x.paper_type||'Question Paper')} · ${escapeHTML(x.status)}</small><div class="admin-row-actions"><button type="button" data-paper-edit="${escapeHTML(x.id)}">Edit</button><button type="button" data-paper-toggle="${escapeHTML(x.id)}">${x.status==='published'?'Unpublish':'Publish'}</button><button type="button" data-paper-delete="${escapeHTML(x.id)}">Delete</button></div></article>`).join(''):'No past papers yet.';
}
function resetPastPaperForm(){const f=$id('adminPastPaperForm');f.reset();$id('pastPaperId').value='';$id('pastPaperFormTitle').textContent='Publish a past paper';$id('pastPaperSave').textContent='Publish past paper';$id('pastPaperCancel').hidden=true;}
$id('adminPastPaperForm')?.addEventListener('submit',async e=>{
  e.preventDefault(); if(!currentAdminUser){showToast('Sign in as an administrator first.');return;}
  const id=$id('pastPaperId').value, file=$id('pastPaperPdf').files[0], old=adminPastPapers.find(x=>String(x.id)===id);
  if(!id&&!file){showToast('Choose the past-paper PDF file.');return;}
  if(file&&file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf')){showToast('Please choose a PDF file.');return;}
  const level=$id('pastPaperLevel').value,subject=$id('pastPaperSubject').value;
  if(!level||!subject){showToast('Choose the education level and subject.');return;}
  const btn=$id('pastPaperSave');btn.disabled=true;btn.textContent='Saving…';let path='';
  try{
    if(file){path=`past-papers/${crypto.randomUUID()}-${safeFileName(file.name)}`;const up=await supabaseClient.storage.from(ADMIN_BUCKET).upload(path,file,{contentType:'application/pdf',upsert:false});if(up.error)throw up.error;}
    const payload={title:$id('pastPaperTitle').value.trim(),description:$id('pastPaperDescription').value.trim()||null,resource_type:'past_paper',level_id:level,class_id:$id('pastPaperClass').value||null,subject_id:subject,author:null,publisher:null,cover_image_url:null,license_name:$id('pastPaperLicense').value.trim(),license_url:null,attribution:null,exam_year:Number($id('pastPaperYear').value),paper_type:$id('pastPaperType').value,status:$id('pastPaperPublish').checked?'published':'draft',created_by:currentAdminUser.id};
    if(path)payload.storage_path=path;
    const result=id?await supabaseClient.from('resources').update(payload).eq('id',id):await supabaseClient.from('resources').insert(payload);
    if(result.error)throw result.error;showToast(id?'Past paper updated.':'Past paper saved.');resetPastPaperForm();await loadAdminPastPapers();await loadPublicPastPapers();
  }catch(err){if(path)await supabaseClient.storage.from(ADMIN_BUCKET).remove([path]);showToast(`Past paper not saved: ${err.message||'Check database and storage permissions.'}`);}
  finally{btn.disabled=false;btn.textContent=$id('pastPaperId').value?'Save changes':'Publish past paper';}
});
$id('pastPaperCancel')?.addEventListener('click',resetPastPaperForm);
$id('pastPaperRefresh')?.addEventListener('click',loadAdminPastPapers);
$id('adminPastPaperRows')?.addEventListener('click',async e=>{
 const edit=e.target.closest('[data-paper-edit]'),toggle=e.target.closest('[data-paper-toggle]'),del=e.target.closest('[data-paper-delete]');
 if(edit){const x=adminPastPapers.find(v=>String(v.id)===edit.dataset.paperEdit);if(!x)return;$id('pastPaperId').value=x.id;$id('pastPaperTitle').value=x.title||'';$id('pastPaperDescription').value=x.description||'';$id('pastPaperLevel').value=x.level_id||'';$id('pastPaperSubject').value=x.subject_id||'';$id('pastPaperClass').value=x.class_id||'';$id('pastPaperYear').value=x.exam_year||'';$id('pastPaperType').value=x.paper_type||'Question Paper';$id('pastPaperLicense').value=x.license_name||'';$id('pastPaperPublish').checked=x.status==='published';$id('pastPaperFormTitle').textContent='Edit past paper';$id('pastPaperSave').textContent='Save changes';$id('pastPaperCancel').hidden=false;$id('adminPastPaperForm').scrollIntoView({behavior:'smooth'});return;}
 const x=adminPastPapers.find(v=>String(v.id)===(toggle?.dataset.paperToggle||del?.dataset.paperDelete));if(!x)return;
 if(toggle){const next=x.status==='published'?'draft':'published';const {error}=await supabaseClient.from('resources').update({status:next}).eq('id',x.id);if(error)showToast(error.message);else{showToast(next==='published'?'Past paper published.':'Past paper unpublished.');await loadAdminPastPapers();await loadPublicPastPapers();}return;}
 if(del&&confirm(`Delete “${x.title}”? This cannot be undone.`)){const {error}=await supabaseClient.from('resources').delete().eq('id',x.id);if(error){showToast(error.message);return;}if(x.storage_path)await supabaseClient.storage.from(ADMIN_BUCKET).remove([x.storage_path]);showToast('Past paper deleted.');await loadAdminPastPapers();await loadPublicPastPapers();}
});
async function loadPublicPastPapers(){
 const target=$id('publicPastPapers');if(!target||!supabaseClient)return;
 const {data,error}=await supabaseClient.from('resources').select('*').eq('resource_type','past_paper').eq('status','published').order('exam_year',{ascending:false});
 if(error){console.warn('Past papers unavailable:',error.message);return;}
 const rows=data||[];if(!rows.length){target.innerHTML='<p class="resource-note">No past papers have been published yet. Please check again soon.</p>';return;}
 target.innerHTML=rows.map(x=>`<article class="published-content-card"><span class="resource-kicker">${escapeHTML(x.paper_type||'PAST PAPER')} · ${escapeHTML(x.exam_year||'')}</span><h3>${escapeHTML(x.title)}</h3><p>${escapeHTML(x.description||'Examination revision resource.')}</p><a href="${escapeHTML(publicStorageUrl(x.storage_path))}" target="_blank" rel="noopener noreferrer">Open PDF ↗</a></article>`).join('');
}
function slugify(s){return String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120)||'faizah-update';}
async function loadAdminNews(){
 const target=$id('adminNewsRows');if(!target||!supabaseClient)return;target.textContent='Loading news…';
 const {data,error}=await supabaseClient.from('posts').select('*').order('created_at',{ascending:false});
 if(error){target.textContent=`Could not load news: ${error.message}`;return;}adminNews=data||[];
 target.innerHTML=adminNews.length?adminNews.map(x=>`<article class="admin-book-row"><strong>${escapeHTML(x.title)}</strong><small>${escapeHTML(x.category||'Education News')} · ${escapeHTML(x.status)}</small><div class="admin-row-actions"><button type="button" data-news-edit="${escapeHTML(x.id)}">Edit</button><button type="button" data-news-toggle="${escapeHTML(x.id)}">${x.status==='published'?'Unpublish':'Publish'}</button><button type="button" data-news-delete="${escapeHTML(x.id)}">Delete</button></div></article>`).join(''):'No news articles yet.';
}
function resetNewsForm(){const f=$id('adminNewsForm');f.reset();$id('newsId').value='';$id('newsFormTitle').textContent='Publish education news';$id('newsSave').textContent='Publish news';$id('newsCancel').hidden=true;}
$id('adminNewsForm')?.addEventListener('submit',async e=>{
 e.preventDefault();if(!currentAdminUser){showToast('Sign in as an administrator first.');return;}
 const id=$id('newsId').value, title=$id('newsTitle').value.trim(), publish=$id('newsPublish').checked;
 const slug=slugify(title)+'-'+(id?String(id).slice(0,8):crypto.randomUUID().slice(0,8));
 const payload={title,slug,excerpt:$id('newsExcerpt').value.trim(),body:$id('newsBody').value.trim(),category:$id('newsCategory').value,featured_image_url:$id('newsImage').value.trim()||null,status:publish?'published':'draft',author_id:currentAdminUser.id,published_at:publish?(adminNews.find(x=>String(x.id)===id)?.published_at||new Date().toISOString()):null};
 const btn=$id('newsSave');btn.disabled=true;btn.textContent='Saving…';
 try{const result=id?await supabaseClient.from('posts').update(payload).eq('id',id):await supabaseClient.from('posts').insert(payload);if(result.error)throw result.error;showToast(id?'News article updated.':'News article saved.');resetNewsForm();await loadAdminNews();await loadPublicNews();}
 catch(err){showToast(`News not saved: ${err.message||'Check database permissions.'}`);}finally{btn.disabled=false;btn.textContent=$id('newsId').value?'Save changes':'Publish news';}
});
$id('newsCancel')?.addEventListener('click',resetNewsForm);$id('newsRefresh')?.addEventListener('click',loadAdminNews);
$id('adminNewsRows')?.addEventListener('click',async e=>{
 const edit=e.target.closest('[data-news-edit]'),toggle=e.target.closest('[data-news-toggle]'),del=e.target.closest('[data-news-delete]');
 if(edit){const x=adminNews.find(v=>String(v.id)===edit.dataset.newsEdit);if(!x)return;$id('newsId').value=x.id;$id('newsTitle').value=x.title||'';$id('newsCategory').value=x.category||'Education News';$id('newsImage').value=x.featured_image_url||'';$id('newsExcerpt').value=x.excerpt||'';$id('newsBody').value=x.body||'';$id('newsPublish').checked=x.status==='published';$id('newsFormTitle').textContent='Edit news article';$id('newsSave').textContent='Save changes';$id('newsCancel').hidden=false;$id('adminNewsForm').scrollIntoView({behavior:'smooth'});return;}
 const x=adminNews.find(v=>String(v.id)===(toggle?.dataset.newsToggle||del?.dataset.newsDelete));if(!x)return;
 if(toggle){const next=x.status==='published'?'draft':'published';const {error}=await supabaseClient.from('posts').update({status:next,published_at:next==='published'?(x.published_at||new Date().toISOString()):null}).eq('id',x.id);if(error)showToast(error.message);else{showToast(next==='published'?'News published.':'News unpublished.');await loadAdminNews();await loadPublicNews();}return;}
 if(del&&confirm(`Delete “${x.title}”? This cannot be undone.`)){const {error}=await supabaseClient.from('posts').delete().eq('id',x.id);if(error)showToast(error.message);else{showToast('News article deleted.');await loadAdminNews();await loadPublicNews();}}
});
async function loadPublicNews(){
 const target=$id('publicEducationNews');if(!target||!supabaseClient)return;
 const {data,error}=await supabaseClient.from('posts').select('*').eq('status','published').order('published_at',{ascending:false});
 if(error){console.warn('Education news unavailable:',error.message);return;}const rows=data||[];
 target.innerHTML=rows.length?rows.map(x=>`<article class="published-content-card news-published-card">${x.featured_image_url?`<img src="${escapeHTML(x.featured_image_url)}" alt="" loading="lazy">`:''}<span class="resource-kicker">${escapeHTML(x.category||'EDUCATION NEWS')}</span><h3>${escapeHTML(x.title)}</h3><p>${escapeHTML(x.excerpt||'')}</p><details><summary>Read full update</summary><div class="news-article-body">${escapeHTML(x.body||'').replace(/\n/g,'<br>')}</div></details></article>`).join(''):'<p class="resource-note">No education news has been published yet. Please check again soon.</p>';
}
// Extend existing admin initialisation without changing its working book upload flow.
const _refreshAdminAccess = refreshAdminAccess;
refreshAdminAccess = async function(user){await _refreshAdminAccess(user);if(user&&currentAdminUser&&adminWorkspace&&!adminWorkspace.hidden){fillPastPaperOptions();await Promise.all([loadAdminPastPapers(),loadAdminNews()]);}};
if(supabaseClient){loadPublicPastPapers();loadPublicNews();}
