const OWNER="ER-MUBASHIR-HUSSAIN", REPO="Jkssb-mts-4th-class-2026-27-", BRANCH="main";
const SITE_URL=`https://${OWNER.toLowerCase()}.github.io/${REPO}/`;
const treeUrl=`https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`;
const folders={"study-material/general-awareness/":"General Awareness","study-material/english/":"English","study-material/reasoning/":"Reasoning","study-material/numerical-ability/":"Numerical Ability","study-material/computer/":"Computer","pyq/":"Previous Papers"};
let allPdfs=[],recentPaths=new Set();
let pdfDoc=null,currentPdfPage=1,currentPdfUrl="",pdfRenderTask=null,openedPreviewHistory=false;
const $=s=>document.querySelector(s);
function esc(s){return String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function prettyName(path){return path.split("/").pop().replace(/\.pdf$/i,"").replace(/[-_]/g," ");}
function category(path){const folder=Object.keys(folders).find(k=>path.startsWith(k));return folder?folder.replace(/^study-material\//,"").replace(/\/$/,""):"other";}
function materialSection(path){if(!path.startsWith("study-material/general-awareness/"))return folders[Object.keys(folders).find(k=>path.startsWith(k))]||"Study material";const sub=path.slice("study-material/general-awareness/".length).split("/")[0];const names={history:"History",geography:"Geography","political-science":"Political Science"};return sub&&sub.toLowerCase().endsWith(".pdf")?"General Awareness":`General Awareness · ${names[sub]||sub.replace(/[-_]/g," ").replace(/\b\w/g,c=>c.toUpperCase())}`;}
function pdfRawUrl(path){return `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path.split("/").map(encodeURIComponent).join("/")}`;}
function shareData(title,url){if(navigator.share){navigator.share({title,text:`${title} — JKSSB MTS Study Hub`,url}).catch(()=>{});}else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(url).then(()=>alert("Link copied! Share it with your friends."),()=>prompt("Copy this link:",url));}else prompt("Copy this link:",url);}
function shareMaterial(path){const url=new URL(SITE_URL);url.searchParams.set("material",path);url.hash="materials";shareData(prettyName(path),url.toString());}
function renderRecentPopup(){const box=$("#recentMaterialPopup");const newest=allPdfs.find(f=>recentPaths.has(f.path));if(!newest){box.hidden=true;box.innerHTML="";return;}const title=prettyName(newest.path),url=pdfRawUrl(newest.path);box.hidden=false;box.innerHTML=`<div><span class="new-badge">NEW</span><b> Recently uploaded material</b><p>${esc(title)} is now available. Open it from the study library.</p></div><div class="recent-popup-actions"><a class="mini-btn primary" href="${url}" target="_blank" rel="noopener">Download PDF</a><button class="mini-btn" id="dismissRecent">✕</button></div>`;$("#dismissRecent").addEventListener("click",()=>{box.hidden=true;});}
function renderPdfs(){
 const filter=$("#subjectFilter").value;const items=allPdfs.filter(f=>filter==="all"||category(f.path)===filter);
 const selectedName=filter==="all"?"All study materials":(folders[filter==="pyq"?"pyq/":`study-material/${filter}/`]||"Study materials");
 $("#libraryTitle").textContent=selectedName;$("#libraryHint").textContent=filter==="all"?"Browse PDFs organised by subject.":`Showing resources for ${selectedName}.`;
 document.querySelectorAll(".subject-card").forEach(card=>card.classList.toggle("selected",card.dataset.subject===filter));
 $("#pdfCount").textContent=allPdfs.length;renderRecentPopup();$("#pdfStatus").textContent=items.length?`${items.length} PDF resource(s) found in ${selectedName}.`:(filter==="all"?"No PDF files found yet. Upload PDFs to the subject folders in GitHub.":`No PDFs found in ${selectedName} yet. Upload PDF files into its GitHub folder.`);
 $("#pdfList").innerHTML=items.map(f=>{const url=pdfRawUrl(f.path),title=prettyName(f.path),isNew=recentPaths.has(f.path);return `<article class="pdf-card ${isNew?'recent-material':''}"><div class="pdf-meta"><b>${esc(title)} ${isNew?'<span class="new-badge">NEW</span>':''}</b><small>${esc(materialSection(f.path))}</small></div><div class="pdf-actions"><button class="mini-btn primary" data-preview="${encodeURIComponent(url)}" data-title="${esc(title)}">Preview</button><a class="mini-btn" href="${url}" target="_blank" rel="noopener" download>Download</a><button class="mini-btn share-material" data-share="${encodeURIComponent(f.path)}">Share</button></div>${isNew?'<div class="recent-note">✨ Recently uploaded material</div>':''}</article>`}).join("");
 document.querySelectorAll("[data-preview]").forEach(b=>b.addEventListener("click",()=>openPreview(decodeURIComponent(b.dataset.preview),b.dataset.title)));
 document.querySelectorAll("[data-share]").forEach(b=>b.addEventListener("click",()=>shareMaterial(decodeURIComponent(b.dataset.share))));
 const requested=new URLSearchParams(location.search).get("material");if(requested){const found=items.find(f=>f.path===requested)||allPdfs.find(f=>f.path===requested);if(found){$("#subjectFilter").value=category(found.path)==="other"?"all":category(found.path);if(category(found.path)==="other")$("#subjectFilter").value="pyq";renderPdfsNoRequest();const card=[...document.querySelectorAll(".pdf-card")].find(el=>el.querySelector(".pdf-meta b")?.textContent.includes(prettyName(found.path)));card?.scrollIntoView({behavior:"smooth",block:"center"});if(card){card.classList.add("shared-highlight");setTimeout(()=>card.classList.remove("shared-highlight"),5000);}history.replaceState({},"",location.pathname+location.hash);}}
}
function renderPdfsNoRequest(){const p=new URLSearchParams(location.search);p.delete("material");const old=location.search;history.replaceState({},"",location.pathname+(p.toString()?`?${p}`:"")+location.hash);renderPdfsCore();history.replaceState({},"",location.pathname+old+location.hash);}
function renderPdfsCore(){const filter=$("#subjectFilter").value,items=allPdfs.filter(f=>filter==="all"||category(f.path)===filter);const selectedName=filter==="all"?"All study materials":(folders[filter==="pyq"?"pyq/":`study-material/${filter}/`]||"Study materials");$("#libraryTitle").textContent=selectedName;$("#libraryHint").textContent=`Showing resources for ${selectedName}.`;$("#pdfCount").textContent=allPdfs.length;$("#pdfStatus").textContent=`${items.length} PDF resource(s) found in ${selectedName}.`;
 $("#pdfList").innerHTML=items.map(f=>{const url=pdfRawUrl(f.path),title=prettyName(f.path),isNew=recentPaths.has(f.path);return `<article class="pdf-card ${isNew?'recent-material':''}"><div class="pdf-meta"><b>${esc(title)} ${isNew?'<span class="new-badge">NEW</span>':''}</b><small>${esc(materialSection(f.path))}</small></div><div class="pdf-actions"><button class="mini-btn primary" data-preview="${encodeURIComponent(url)}" data-title="${esc(title)}">Preview</button><a class="mini-btn" href="${url}" target="_blank" rel="noopener" download>Download</a><button class="mini-btn share-material" data-share="${encodeURIComponent(f.path)}">Share</button></div>${isNew?'<div class="recent-note">✨ Recently uploaded material</div>':''}</article>`}).join("");
 document.querySelectorAll("[data-preview]").forEach(b=>b.addEventListener("click",()=>openPreview(decodeURIComponent(b.dataset.preview),b.dataset.title)));document.querySelectorAll("[data-share]").forEach(b=>b.addEventListener("click",()=>shareMaterial(decodeURIComponent(b.dataset.share))));}
async function loadRecentMaterials(){try{const r=await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/commits?per_page=8`);if(!r.ok)return;const commits=await r.json();const cutoff=Date.now()-7*86400000;for(const c of commits.slice(0,5)){if(new Date(c.commit?.committer?.date||c.commit?.author?.date||0).getTime()<cutoff)continue;const d=await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/commits/${c.sha}`);if(!d.ok)continue;const detail=await d.json();for(const f of detail.files||[]){if(f.filename?.toLowerCase().endsWith(".pdf"))recentPaths.add(f.filename);}}}catch(e){/* Recent badge is optional; PDF library still works. */}}
async function loadPdfs(){$("#pdfStatus").textContent="Loading PDFs from GitHub…";try{const [res]=await Promise.all([fetch(treeUrl),loadRecentMaterials()]);if(!res.ok)throw Error("GitHub API response "+res.status);const data=await res.json();allPdfs=(data.tree||[]).filter(x=>x.type==="blob"&&x.path.toLowerCase().endsWith(".pdf")&&Object.keys(folders).some(k=>x.path.startsWith(k))).map(x=>({path:x.path}));renderPdfs();}catch(e){$("#pdfStatus").textContent="Could not load PDFs automatically. Check repository visibility and GitHub API availability.";$("#pdfList").innerHTML="";}}

async function renderPdfPage(pageNum){
 const wrap=$("#pdfViewerCanvasWrap");
 if(!pdfDoc||!wrap)return;
 if(pdfRenderTask?.cancel)pdfRenderTask.cancel();
 const page=await pdfDoc.getPage(pageNum);
 const containerWidth=Math.max(260,wrap.clientWidth-24);
 const unscaled=page.getViewport({scale:1});
 const scale=Math.min(1.8,containerWidth/unscaled.width);
 const viewport=page.getViewport({scale});
 const canvas=document.createElement("canvas");
 const ctx=canvas.getContext("2d");
 canvas.width=Math.floor(viewport.width);
 canvas.height=Math.floor(viewport.height);
 wrap.innerHTML="";
 wrap.appendChild(canvas);
 $("#pdfPageInfo").textContent=`Page ${pageNum} of ${pdfDoc.numPages}`;
 $("#prevPdfPage").disabled=pageNum<=1;
 $("#nextPdfPage").disabled=pageNum>=pdfDoc.numPages;
 pdfRenderTask=page.render({canvasContext:ctx,viewport});
 await pdfRenderTask.promise;
}

async function openPreview(url,title){
 currentPdfUrl=url;
 $("#pdfModalTitle").textContent=title||"PDF Preview";
 $("#pdfPageInfo").textContent="Loading PDF preview…";
 $("#openPdfTab").href=url;
 $("#downloadPdf").href=url;
 const wrap=$("#pdfViewerCanvasWrap");
 const frame=$("#pdfFrame");
 frame.hidden=true;
 frame.src="about:blank";
 wrap.hidden=false;
 wrap.innerHTML=`<div class="pdf-viewer-status">Rendering PDF inside viewer…</div>`;
 $("#prevPdfPage").disabled=true;
 $("#nextPdfPage").disabled=true;
 $("#pdfModal").classList.add("open");
 $("#pdfModal").setAttribute("aria-hidden","false");
 if(!history.state?.pdfPreview){
  history.pushState({pdfPreview:true},"",location.pathname+location.search+"#pdf-preview");
  openedPreviewHistory=true;
 }
 try{
  if(!window.pdfjsLib)throw Error("PDF.js unavailable");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  pdfDoc=await window.pdfjsLib.getDocument({url}).promise;
  currentPdfPage=1;
  await renderPdfPage(currentPdfPage);
 }catch(err){
  pdfDoc=null;
  wrap.hidden=true;
  frame.hidden=false;
  frame.src=url+"#toolbar=1&navpanes=0";
  $("#pdfPageInfo").textContent="Embedded browser preview";
 }
}

function closePreview(fromPopState=false){
 if(pdfRenderTask?.cancel)pdfRenderTask.cancel();
 pdfDoc=null;
 currentPdfUrl="";
 $("#pdfModal").classList.remove("open");
 $("#pdfModal").setAttribute("aria-hidden","true");
 $("#pdfFrame").src="about:blank";
 $("#pdfFrame").hidden=true;
 const wrap=$("#pdfViewerCanvasWrap");
 if(wrap){wrap.innerHTML="";wrap.hidden=false;}
 if(!fromPopState&&openedPreviewHistory&&history.state?.pdfPreview){
  openedPreviewHistory=false;
  history.back();
 }else{
  openedPreviewHistory=false;
 }
}

$("#backPdf").addEventListener("click",()=>closePreview(false));
$("#closePdf").addEventListener("click",()=>closePreview(false));
$("#prevPdfPage").addEventListener("click",()=>{if(pdfDoc&&currentPdfPage>1){currentPdfPage--;renderPdfPage(currentPdfPage);}});
$("#nextPdfPage").addEventListener("click",()=>{if(pdfDoc&&currentPdfPage<pdfDoc.numPages){currentPdfPage++;renderPdfPage(currentPdfPage);}});
$("#pdfModal").addEventListener("click",e=>{if(e.target.id==="pdfModal")closePreview(false);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#pdfModal").classList.contains("open"))closePreview(false);});
window.addEventListener("popstate",()=>{if($("#pdfModal").classList.contains("open"))closePreview(true);});
$("#subjectFilter").addEventListener("change",()=>{const q=new URLSearchParams(location.search);q.delete("material");history.replaceState({},"",location.pathname+(q.toString()?`?${q}`:"")+location.hash);renderPdfs();});$("#retryPdfs").addEventListener("click",loadPdfs);
document.querySelectorAll(".subject-card").forEach(b=>b.addEventListener("click",()=>{$("#subjectFilter").value=b.dataset.subject;renderPdfs();document.querySelector(".library-panel").scrollIntoView({behavior:"smooth",block:"start"});}));
$("#openPyq").addEventListener("click",()=>{$("#subjectFilter").value="pyq";renderPdfs();document.querySelector(".library-panel").scrollIntoView({behavior:"smooth",block:"start"});});
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark-mode");localStorage.setItem("jkssb-theme",document.body.classList.contains("dark-mode")?"dark":"light");});if(localStorage.getItem("jkssb-theme")==="dark")document.body.classList.add("dark-mode");
$("#shareWebsite").addEventListener("click",()=>shareData("JKSSB MTS Free Study Hub",SITE_URL));
async function loadTests(){const host=$("#mockTestList");try{const r=await fetch("data/mock-tests.json?v="+Date.now(),{cache:"no-store"});if(!r.ok)throw Error("Mock test JSON missing (HTTP "+r.status+")");const data=await r.json();const tests=Array.isArray(data.tests)?data.tests:[];const valid=tests.filter(t=>t&&t.id&&Array.isArray(t.questions)&&t.questions.length);$("#testCount").textContent=valid.length;if(!valid.length)throw Error("No valid test entries found");host.innerHTML=valid.map((t,i)=>`<article class="mock-card clay" style="animation-delay:${i*.07}s"><div class="test-icon">📝</div><h3>${esc(t.title||`Mock Test ${i+1}`)}</h3><p>${esc(t.description||"JKSSB MTS practice test")}</p><div class="test-tags"><span>⏱ ${Number(t.durationMinutes)||60} min</span><span>❓ ${t.questions.length} questions</span><span>★ ${Number(t.totalMarks)||t.questions.length} marks</span></div><a class="btn btn-dark" href="test.html?id=${encodeURIComponent(t.id)}">View test & start →</a></article>`).join("");}catch(e){$("#testCount").textContent="0";host.innerHTML=`<div class="empty-state clay">Mock tests could not load: ${esc(e.message)}. Check that <code>data/mock-tests.json</code> is valid JSON and committed to GitHub.</div>`;}}

// Feedback form: Google Apps Script endpoint stays in the form configuration, not the recipient email.
(function setupFeedback(){
 const form=$("#feedbackForm");if(!form)return;
 const started=$("#feedbackStartedAt"),status=$("#feedbackStatus"),frame=$("#feedbackFrame");
 started.value=String(Date.now());
 form.addEventListener("submit",e=>{
  const endpoint=form.dataset.scriptUrl||"";
  if(!endpoint||endpoint.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT")){e.preventDefault();status.textContent="Feedback is not connected yet. Add your Google Apps Script Web App URL in index.html first.";status.classList.add("error");return;}
  if(!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(endpoint)){e.preventDefault();status.textContent="Please check the Google Apps Script Web App URL.";status.classList.add("error");return;}
  form.action=endpoint;status.textContent="Submitting your feedback…";status.classList.remove("error");
  let finished=false;const onLoad=()=>{if(finished)return;finished=true;status.textContent="Thank you! Your feedback has been sent.";form.reset();started.value=String(Date.now());frame.removeEventListener("load",onLoad);};
  frame.addEventListener("load",onLoad);setTimeout(()=>{if(!finished){status.textContent="Your feedback was submitted. If you do not receive confirmation, please try again.";frame.removeEventListener("load",onLoad);}},5000);
 });
})();
loadPdfs();loadTests();
