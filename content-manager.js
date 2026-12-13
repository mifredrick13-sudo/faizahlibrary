/* FAIZAH Digital Library - past papers and education news.
   Loaded after app.js. It reuses app.js globals: supabaseClient, escapeHTML,
   showToast, safeFileName, publicStorageUrl, ADMIN_BUCKET, currentAdminUser,
   adminLevels, adminSubjects, adminClasses, fieldValue.

   Past papers  -> public.resources  (resource_type = 'past_paper', exam_year, paper_type)
   News         -> public.posts      (category, featured_image_url)
   Run supabase/past_papers_news_setup.sql in Supabase first. */

let adminPastPapers = [];
let adminNews = [];

const $id = id => document.getElementById(id);
const nameOf = (list, id) => fieldValue((list || []).find(x => String(x.id) === String(id)), ["name", "title"]);
const safeHttpUrl = value => /^https?:\/\//i.test(String(value || "").trim()) ? String(value).trim() : "";
const formatDate = value => { try { return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); } catch { return ""; } };
const slugify = text => String(text).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "news";

/* ---------- Public: lookups ---------- */
async function loadCurriculumNames() {
  const [l, s, c] = await Promise.all([
    supabaseClient.from("education_levels").select("*"),
    supabaseClient.from("subjects").select("*"),
    supabaseClient.from("classes").select("*")
  ]);
  return { levels: l.data || [], subjects: s.data || [], classes: c.data || [] };
}

/* ---------- Public: past papers ---------- */
async function loadPublicPastPapers() {
  const box = $id("publicPastPapers");
  if (!box || !supabaseClient) return;
  const { data, error } = await supabaseClient.from("resources").select("*")
    .eq("resource_type", "past_paper").eq("status", "published")
    .order("exam_year", { ascending: false, nullsFirst: false });
  if (error) {
    console.error("Past papers failed to load:", error);
    box.innerHTML = `<p class="resource-note">Past papers could not be loaded: ${escapeHTML(error.message)}</p>`;
    return;
  }
  if (!data.length) {
    box.innerHTML = '<p class="resource-note">Past papers published by FAIZAH will appear here.</p>';
    return;
  }
  const { levels, subjects, classes } = await loadCurriculumNames();
  box.innerHTML = data.map(row => {
    const url = publicStorageUrl(row.storage_path);
    const meta = [nameOf(levels, row.level_id), nameOf(classes, row.class_id), nameOf(subjects, row.subject_id)].filter(Boolean).join(" · ");
    return `<article class="published-content-card">
      <span class="resource-kicker">${escapeHTML((row.paper_type || "Past paper").toUpperCase())}${row.exam_year ? " · " + escapeHTML(row.exam_year) : ""}</span>
      <h3>${escapeHTML(row.title)}</h3>
      ${meta ? `<p>${escapeHTML(meta)}</p>` : ""}
      ${row.description ? `<p>${escapeHTML(row.description)}</p>` : ""}
      ${url ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener">Open PDF ↗</a>` : ""}
    </article>`;
  }).join("");
}

/* ---------- Public: news ---------- */
async function loadPublicNews() {
  const box = $id("publicEducationNews");
  if (!box || !supabaseClient) return;
  const { data, error } = await supabaseClient.from("posts").select("*")
    .eq("status", "published").order("published_at", { ascending: false, nullsFirst: false });
  if (error) {
    console.error("News failed to load:", error);
    box.innerHTML = `<p class="resource-note">News could not be loaded: ${escapeHTML(error.message)}</p>`;
    return;
  }
  if (!data.length) {
    box.innerHTML = '<p class="resource-note">Education news published by FAIZAH will appear here.</p>';
    return;
  }
  box.innerHTML = data.map(post => {
    const img = safeHttpUrl(post.featured_image_url);
    return `<article class="published-content-card">
      ${img ? `<img src="${escapeHTML(img)}" alt="" loading="lazy">` : ""}
      <span class="resource-kicker">${escapeHTML((post.category || "Education News").toUpperCase())}${post.published_at ? " · " + escapeHTML(formatDate(post.published_at)) : ""}</span>
      <h3>${escapeHTML(post.title)}</h3>
      ${post.excerpt ? `<p>${escapeHTML(post.excerpt)}</p>` : ""}
      ${post.body ? `<details><summary>Read full article</summary><div class="news-article-body" style="white-space:pre-wrap">${escapeHTML(post.body)}</div></details>` : ""}
    </article>`;
  }).join("");
}

/* ---------- Admin: past papers ---------- */
function resetPastPaperForm() {
  $id("adminPastPaperForm").reset();
  $id("pastPaperId").value = "";
  $id("pastPaperFormTitle").textContent = "Publish a past paper";
  $id("pastPaperSave").textContent = "Publish past paper";
  $id("pastPaperCancel").hidden = true;
}

async function loadAdminPastPapers() {
  const target = $id("adminPastPaperRows");
  target.textContent = "Loading…";
  const { data, error } = await supabaseClient.from("resources").select("*")
    .eq("resource_type", "past_paper").order("created_at", { ascending: false });
  if (error) { target.textContent = `Could not load past papers: ${error.message}`; return; }
  adminPastPapers = data || [];
  if (!adminPastPapers.length) { target.textContent = "No past papers yet. Use the form to add one."; return; }
  target.innerHTML = adminPastPapers.map(p => `<article class="admin-book-row"><strong>${escapeHTML(p.title)}</strong><small>${escapeHTML(p.status)} · ${escapeHTML(p.paper_type || "Paper")} ${escapeHTML(p.exam_year || "")}</small><div class="admin-row-actions"><button type="button" data-edit-paper="${escapeHTML(p.id)}">Edit</button><button type="button" data-toggle-paper="${escapeHTML(p.id)}">${p.status === "published" ? "Unpublish" : "Publish"}</button><button type="button" data-delete-paper="${escapeHTML(p.id)}">Delete</button></div></article>`).join("");
}

function editPastPaper(id) {
  const p = adminPastPapers.find(x => String(x.id) === String(id));
  if (!p) return;
  $id("pastPaperId").value = p.id;
  $id("pastPaperTitle").value = p.title || "";
  $id("pastPaperLevel").value = p.level_id || "";
  $id("pastPaperLevel").dispatchEvent(new Event("change"));
  $id("pastPaperSubject").value = p.subject_id || "";
  $id("pastPaperClass").value = p.class_id || "";
  $id("pastPaperYear").value = p.exam_year || "";
  $id("pastPaperType").value = p.paper_type || "Question Paper";
  $id("pastPaperDescription").value = p.description || "";
  $id("pastPaperLicense").value = p.license_name || "";
  $id("pastPaperPublish").checked = p.status === "published";
  $id("pastPaperFormTitle").textContent = "Edit past paper";
  $id("pastPaperSave").textContent = "Save changes";
  $id("pastPaperCancel").hidden = false;
  $id("adminPastPaperForm").scrollIntoView({ behavior: "smooth" });
}

async function savePastPaper(event) {
  event.preventDefault();
  if (!currentAdminUser) { showToast("Sign in with an administrator account first."); return; }
  const editingId = $id("pastPaperId").value;
  const pdf = $id("pastPaperPdf").files[0];
  if (!editingId && !pdf) { showToast("Please choose the PDF file."); return; }
  if (pdf && pdf.type !== "application/pdf" && !pdf.name.toLowerCase().endsWith(".pdf")) { showToast("Please upload a PDF file."); return; }
  const levelId = $id("pastPaperLevel").value;
  if (!levelId) { showToast("Please choose an education level."); return; }
  const btn = $id("pastPaperSave");
  btn.disabled = true; btn.textContent = "Saving…";
  let uploaded = "";
  try {
    if (pdf) {
      uploaded = `past-papers/${crypto.randomUUID()}-${safeFileName(pdf.name)}`;
      const up = await supabaseClient.storage.from(ADMIN_BUCKET).upload(uploaded, pdf, { contentType: "application/pdf", upsert: false });
      if (up.error) throw up.error;
    }
    const payload = {
      title: $id("pastPaperTitle").value.trim(),
      description: $id("pastPaperDescription").value.trim() || null,
      resource_type: "past_paper",
      level_id: levelId,
      class_id: $id("pastPaperClass").value || null,
      subject_id: $id("pastPaperSubject").value || null,
      exam_year: Number($id("pastPaperYear").value) || null,
      paper_type: $id("pastPaperType").value,
      license_name: $id("pastPaperLicense").value.trim() || "Not specified",
      status: $id("pastPaperPublish").checked ? "published" : "draft",
      created_by: currentAdminUser.id
    };
    if (uploaded) payload.storage_path = uploaded;
    const oldPath = editingId ? adminPastPapers.find(x => String(x.id) === editingId)?.storage_path : null;
    const result = editingId
      ? await supabaseClient.from("resources").update(payload).eq("id", editingId)
      : await supabaseClient.from("resources").insert(payload);
    if (result.error) throw result.error;
    if (uploaded && oldPath) await supabaseClient.storage.from(ADMIN_BUCKET).remove([oldPath]);
    showToast(editingId ? "Past paper updated." : "Past paper saved.");
    resetPastPaperForm();
    await loadAdminPastPapers();
    await loadPublicPastPapers();
  } catch (error) {
    if (uploaded) await supabaseClient.storage.from(ADMIN_BUCKET).remove([uploaded]);
    showToast(`Past paper not saved: ${error.message || "check database and Storage permissions."}`);
  } finally {
    btn.disabled = false;
    btn.textContent = $id("pastPaperId").value ? "Save changes" : "Publish past paper";
  }
}

async function pastPaperRowAction(event) {
  const edit = event.target.closest("[data-edit-paper]");
  const toggle = event.target.closest("[data-toggle-paper]");
  const del = event.target.closest("[data-delete-paper]");
  if (edit) { editPastPaper(edit.dataset.editPaper); return; }
  if (toggle) {
    const p = adminPastPapers.find(x => String(x.id) === toggle.dataset.togglePaper);
    if (!p) return;
    const next = p.status === "published" ? "draft" : "published";
    const { error } = await supabaseClient.from("resources").update({ status: next }).eq("id", p.id);
    if (error) { showToast(error.message); return; }
    showToast(next === "published" ? "Past paper published." : "Past paper unpublished.");
    await loadAdminPastPapers(); await loadPublicPastPapers();
    return;
  }
  if (del) {
    const p = adminPastPapers.find(x => String(x.id) === del.dataset.deletePaper);
    if (!p || !confirm(`Delete “${p.title}”? This cannot be undone.`)) return;
    const { error } = await supabaseClient.from("resources").delete().eq("id", p.id);
    if (error) { showToast(error.message); return; }
    if (p.storage_path) await supabaseClient.storage.from(ADMIN_BUCKET).remove([p.storage_path]);
    showToast("Past paper deleted.");
    await loadAdminPastPapers(); await loadPublicPastPapers();
  }
}

/* ---------- Admin: news ---------- */
function resetNewsForm() {
  $id("adminNewsForm").reset();
  $id("newsId").value = "";
  $id("newsFormTitle").textContent = "Publish education news";
  $id("newsSave").textContent = "Publish news";
  $id("newsCancel").hidden = true;
}

async function loadAdminNews() {
  const target = $id("adminNewsRows");
  target.textContent = "Loading…";
  const { data, error } = await supabaseClient.from("posts").select("*").order("created_at", { ascending: false });
  if (error) { target.textContent = `Could not load news: ${error.message}`; return; }
  adminNews = data || [];
  if (!adminNews.length) { target.textContent = "No news yet. Use the form to add the first article."; return; }
  target.innerHTML = adminNews.map(n => `<article class="admin-book-row"><strong>${escapeHTML(n.title)}</strong><small>${escapeHTML(n.status)} · ${escapeHTML(n.category || "Education News")}</small><div class="admin-row-actions"><button type="button" data-edit-news="${escapeHTML(n.id)}">Edit</button><button type="button" data-toggle-news="${escapeHTML(n.id)}">${n.status === "published" ? "Unpublish" : "Publish"}</button><button type="button" data-delete-news="${escapeHTML(n.id)}">Delete</button></div></article>`).join("");
}

function editNews(id) {
  const n = adminNews.find(x => String(x.id) === String(id));
  if (!n) return;
  $id("newsId").value = n.id;
  $id("newsTitle").value = n.title || "";
  $id("newsCategory").value = n.category || "Education News";
  $id("newsImage").value = n.featured_image_url || "";
  $id("newsExcerpt").value = n.excerpt || "";
  $id("newsBody").value = n.body || "";
  $id("newsPublish").checked = n.status === "published";
  $id("newsFormTitle").textContent = "Edit news article";
  $id("newsSave").textContent = "Save changes";
  $id("newsCancel").hidden = false;
  $id("adminNewsForm").scrollIntoView({ behavior: "smooth" });
}

async function saveNews(event) {
  event.preventDefault();
  if (!currentAdminUser) { showToast("Sign in with an administrator account first."); return; }
  const editingId = $id("newsId").value;
  const existing = editingId ? adminNews.find(x => String(x.id) === editingId) : null;
  const publish = $id("newsPublish").checked;
  const title = $id("newsTitle").value.trim();
  const imageRaw = $id("newsImage").value.trim();
  if (imageRaw && !safeHttpUrl(imageRaw)) { showToast("The image link must start with https://"); return; }
  const btn = $id("newsSave");
  btn.disabled = true; btn.textContent = "Saving…";
  const payload = {
    title,
    excerpt: $id("newsExcerpt").value.trim(),
    body: $id("newsBody").value.trim(),
    category: $id("newsCategory").value,
    featured_image_url: imageRaw || null,
    status: publish ? "published" : "draft",
    published_at: publish ? (existing?.published_at || new Date().toISOString()) : (existing?.published_at || null)
  };
  try {
    let result;
    if (editingId) {
      result = await supabaseClient.from("posts").update(payload).eq("id", editingId);
    } else {
      payload.slug = `${slugify(title)}-${Math.random().toString(36).slice(2, 7)}`;
      payload.author_id = currentAdminUser.id;
      result = await supabaseClient.from("posts").insert(payload);
    }
    if (result.error) throw result.error;
    showToast(editingId ? "News updated." : "News saved.");
    resetNewsForm();
    await loadAdminNews();
    await loadPublicNews();
  } catch (error) {
    showToast(`News not saved: ${error.message || "check database permissions."}`);
  } finally {
    btn.disabled = false;
    btn.textContent = $id("newsId").value ? "Save changes" : "Publish news";
  }
}

async function newsRowAction(event) {
  const edit = event.target.closest("[data-edit-news]");
  const toggle = event.target.closest("[data-toggle-news]");
  const del = event.target.closest("[data-delete-news]");
  if (edit) { editNews(edit.dataset.editNews); return; }
  if (toggle) {
    const n = adminNews.find(x => String(x.id) === toggle.dataset.toggleNews);
    if (!n) return;
    const next = n.status === "published" ? "draft" : "published";
    const patch = { status: next };
    if (next === "published" && !n.published_at) patch.published_at = new Date().toISOString();
    const { error } = await supabaseClient.from("posts").update(patch).eq("id", n.id);
    if (error) { showToast(error.message); return; }
    showToast(next === "published" ? "News published." : "News unpublished.");
    await loadAdminNews(); await loadPublicNews();
    return;
  }
  if (del) {
    const n = adminNews.find(x => String(x.id) === del.dataset.deleteNews);
    if (!n || !confirm(`Delete “${n.title}”? This cannot be undone.`)) return;
    const { error } = await supabaseClient.from("posts").delete().eq("id", n.id);
    if (error) { showToast(error.message); return; }
    showToast("News deleted.");
    await loadAdminNews(); await loadPublicNews();
  }
}


/* ---------- Public: author / teacher submissions ---------- */
async function sendSubmission(event) {
  event.preventDefault();
  const form = event.target;
  const btn = $id("teacherSubmitBtn");
  const fd = new FormData(form);
  if (fd.get("website")) return; // spam trap: real people leave this empty
  if (!supabaseClient) { showToast("The site is not connected to Supabase yet."); return; }
  let last = 0;
  try { last = Number(localStorage.getItem("fdlLastSubmission") || 0); } catch {}
  if (Date.now() - last < 60000) { showToast("Please wait a minute before sending another submission."); return; }
  const fileUrl = safeHttpUrl(fd.get("file_url"));
  if (!fileUrl) { showToast("The link must start with https://"); return; }
  if (!form.elements.permission_confirmed.checked) { showToast("Please confirm that you have the right to share this material."); return; }
  const text = name => String(fd.get(name) || "").trim();
  const row = {
    full_name: text("full_name"), email: text("email"), phone: text("phone") || null,
    relationship: text("relationship"), title: text("title"), resource_type: text("resource_type"),
    level: text("level"), subject: text("subject") || null, file_url: fileUrl,
    licence: text("licence"), description: text("description") || null,
    permission_confirmed: true
  };
  btn.disabled = true; const old = btn.textContent; btn.textContent = "Sending…";
  const { error } = await supabaseClient.from("author_submissions").insert(row);
  btn.disabled = false; btn.textContent = old;
  if (error) { console.error(error); showToast(`Could not send: ${error.message}`); return; }
  try { localStorage.setItem("fdlLastSubmission", String(Date.now())); } catch {}
  form.reset();
  showToast("Thank you! Your submission was sent for review.");
}

/* ---------- Admin: review submissions ---------- */
let adminSubmissions = [];
async function loadAdminSubmissions() {
  const target = $id("adminSubmissionRows");
  if (!target) return;
  target.textContent = "Loading…";
  const { data, error } = await supabaseClient.from("author_submissions").select("*").order("created_at", { ascending: false });
  if (error) { target.textContent = `Could not load submissions: ${error.message}`; return; }
  adminSubmissions = data || [];
  if (!adminSubmissions.length) { target.textContent = "No submissions yet."; return; }
  target.innerHTML = adminSubmissions.map(x => {
    const link = safeHttpUrl(x.file_url);
    return `<article class="admin-book-row"><strong>${escapeHTML(x.title)}</strong>
      <small>${escapeHTML(x.status)} · ${escapeHTML(x.resource_type)} · ${escapeHTML(x.level || "")}${x.subject ? " · " + escapeHTML(x.subject) : ""}</small>
      <small>${escapeHTML(x.full_name)} (${escapeHTML(x.relationship)}) · ${escapeHTML(x.email)}${x.phone ? " · " + escapeHTML(x.phone) : ""}</small>
      <small>Permission: ${escapeHTML(x.licence)}</small>
      ${x.description ? `<small>${escapeHTML(x.description)}</small>` : ""}
      <div class="admin-row-actions">${link ? `<a href="${escapeHTML(link)}" target="_blank" rel="noopener">Open file ↗</a>` : ""}
      <button type="button" data-sub-status="approved" data-sub-id="${escapeHTML(x.id)}">Approve</button>
      <button type="button" data-sub-status="rejected" data-sub-id="${escapeHTML(x.id)}">Reject</button>
      <button type="button" data-sub-delete="${escapeHTML(x.id)}">Delete</button></div></article>`;
  }).join("");
}
async function submissionRowAction(event) {
  const st = event.target.closest("[data-sub-status]");
  const del = event.target.closest("[data-sub-delete]");
  if (st) {
    const { error } = await supabaseClient.from("author_submissions").update({ status: st.dataset.subStatus }).eq("id", st.dataset.subId);
    if (error) { showToast(error.message); return; }
    showToast(`Marked as ${st.dataset.subStatus}. To publish it, download the file and upload it with the forms above.`);
    await loadAdminSubmissions();
  } else if (del) {
    if (!confirm("Delete this submission? This cannot be undone.")) return;
    const { error } = await supabaseClient.from("author_submissions").delete().eq("id", del.dataset.subDelete);
    if (error) { showToast(error.message); return; }
    await loadAdminSubmissions();
  }
}

/* Called by app.js once administrator access is confirmed. */
async function loadAdminContent() {
  await Promise.all([loadAdminPastPapers(), loadAdminNews(), loadAdminSubmissions()]);
}

/* ---------- Wire up ---------- */
if (supabaseClient && $id("adminPastPaperForm") && $id("adminNewsForm")) {
  $id("adminPastPaperForm").addEventListener("submit", savePastPaper);
  $id("pastPaperCancel").addEventListener("click", resetPastPaperForm);
  $id("pastPaperRefresh").addEventListener("click", loadAdminPastPapers);
  $id("adminPastPaperRows").addEventListener("click", pastPaperRowAction);
  $id("adminNewsForm").addEventListener("submit", saveNews);
  $id("newsCancel").addEventListener("click", resetNewsForm);
  $id("newsRefresh").addEventListener("click", loadAdminNews);
  $id("adminNewsRows").addEventListener("click", newsRowAction);
  loadPublicPastPapers();
  loadPublicNews();
  if ($id("teacherForm")) $id("teacherForm").addEventListener("submit", sendSubmission);
  if ($id("submissionRefresh")) $id("submissionRefresh").addEventListener("click", loadAdminSubmissions);
  if ($id("adminSubmissionRows")) $id("adminSubmissionRows").addEventListener("click", submissionRowAction);
}
