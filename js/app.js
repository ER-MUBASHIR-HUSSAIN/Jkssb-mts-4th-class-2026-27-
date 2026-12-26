const OWNER="ER-MUBASHIR-HUSSAIN", REPO="Jkssb-mts-4th-class-2026-27-", BRANCH="main";
const treeUrl=`https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`;
const folders={"study-material/general-awareness/":"General Awareness","study-material/english/":"English","study-material/reasoning/":"Reasoning","study-material/numerical-ability/":"Numerical Ability","study-material/computer/":"Computer","pyq/":"Previous Papers"};
let allPdfs=[];
const $=s=>document.querySelector(s);
function prettyName(path){return path.split("/").pop().replace(/\.pdf$/i,"").replace(/[-_]/g," ");}
function category(path){const folder=Object.keys(folders).find(k=>path.startsWith(k));return folder?folder.replace(/^study-material\//,"").replace(/\/$/,""):"other";}
function renderPdfs(){
 const filter=$("#subjectFilter").value; const items=allPdfs.filter(f=>filter==="all"||category(f.path)===filter);
 const selectedName=filter==="all"?"All study materials":(folders[filter==="pyq"?"pyq/":`study-material/${filter}/`]||"Study materials");
 $("#libraryTitle").textContent=selectedName;
 $("#libraryHint").textContent=filter==="all"?"Browse PDFs organised by subject.":`Showing resources for ${selectedName}.`;
 document.querySelectorAll(".subject-card").forEach(card=>card.classList.toggle("selected",card.dataset.subject===filter));
 $("#pdfCount").textContent=allPdfs.length; $("#pdfStatus").textContent=items.length?`${items.length} PDF resource(s) found in ${selectedName}.`:(filter==="all"?"No PDF files found yet. Upload PDFs to the subject folders in GitHub.":`No PDFs found in ${selectedName} yet. Upload PDF files into its GitHub folder.`);
 $("#pdfList").innerHTML=items.map(f=>{const url=`https://github.com/${OWNER}/${REPO}/raw/${BRANCH}/${f.path.split("/").map(encodeURIComponent).join("/")}`;const title=prettyName(f.path);return `<article class="pdf-card"><div class="pdf-meta"><b>${escapeHtml(title)}</b><small>${folders[category(f.path)]||"Study material"}</small></div><div class="pdf-actions"><button class="mini-btn primary" data-preview="${encodeURIComponent(url)}" data-title="${escapeHtml(title)}">Preview</button><a class="mini-btn" href="${url}" download>Download</a></div></article>`}).join("");
 document.querySelectorAll("[data-preview]").forEach(b=>b.addEventListener("click",()=>openPreview(decodeURIComponent(b.dataset.preview),b.dataset.title)));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadPdfs(){
 $("#pdfStatus").textContent="Loading PDFs from GitHub…";
 try{const res=await fetch(treeUrl);if(!res.ok)throw new Error("GitHub API response "+res.status);const data=await res.json();allPdfs=(data.tree||[]).filter(x=>x.type==="blob"&&x.path.toLowerCase().endsWith(".pdf")&&Object.keys(folders).some(k=>x.path.startsWith(k))).map(x=>({path:x.path}));renderPdfs();}
 catch(e){$("#pdfStatus").textContent="Could not load PDFs automatically. Check repository visibility and GitHub API availability.";$("#pdfList").innerHTML="";}
}
function openPreview(url,title){$("#pdfModalTitle").textContent=title;$("#pdfFrame").src=url+"#toolbar=1&navpanes=0";$("#openPdfTab").href=url;$("#downloadPdf").href=url;$("#pdfModal").classList.add("open");$("#pdfModal").setAttribute("aria-hidden","false");}
function closePreview(){ $("#pdfModal").classList.remove("open");$("#pdfModal").setAttribute("aria-hidden","true");$("#pdfFrame").src="about:blank";}
$("#closePdf").addEventListener("click",closePreview);$("#pdfModal").addEventListener("click",e=>{if(e.target.id==="pdfModal")closePreview()});
$("#subjectFilter").addEventListener("change",renderPdfs);$("#retryPdfs").addEventListener("click",loadPdfs);
document.querySelectorAll(".subject-card").forEach(b=>b.addEventListener("click",()=>{$("#subjectFilter").value=b.dataset.subject;renderPdfs();document.querySelector(".library-panel").scrollIntoView({behavior:"smooth",block:"start"});}));
$("#openPyq").addEventListener("click",()=>{$("#subjectFilter").value="pyq";renderPdfs();document.querySelector(".library-panel").scrollIntoView({behavior:"smooth",block:"start"});});
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark-mode");localStorage.setItem("jkssb-theme",document.body.classList.contains("dark-mode")?"dark":"light");});
if(localStorage.getItem("jkssb-theme")==="dark")document.body.classList.add("dark-mode");
async function loadTests(){const host=$("#mockTestList");try{const r=await fetch("data/mock-tests.json");if(!r.ok)throw new Error("Mock test JSON missing");const data=await r.json();const tests=data.tests||[];$("#testCount").textContent=tests.length;if(!tests.length){host.innerHTML='<div class="empty-state clay">No mock tests published yet. Add tests to <code>data/mock-tests.json</code>.</div>';return;}host.innerHTML=tests.map((t,i)=>`<article class="mock-card clay" style="animation-delay:${i*.07}s"><div class="test-icon">📝</div><h3>${escapeHtml(t.title||`Mock Test ${i+1}`)}</h3><p>${escapeHtml(t.description||"JKSSB MTS practice test")}</p><div class="test-tags"><span>⏱ ${Number(t.durationMinutes)||60} min</span><span>❓ ${(t.questions||[]).length} questions</span><span>★ ${t.totalMarks||((t.questions||[]).length)} marks</span></div><a class="btn btn-dark" href="test.html?id=${encodeURIComponent(t.id)}">View test & start →</a></article>`).join("");}catch(e){$("#testCount").textContent="0";host.innerHTML='<div class="empty-state clay">Mock tests could not load. Make sure <code>data/mock-tests.json</code> exists and contains valid JSON.</div>';}}
loadPdfs();loadTests();
