const OWNER="ER-MUBASHIR-HUSSAIN", REPO="Jkssb-mts-4th-class-2026-27-", BRANCH="main";
const SITE_URL=`https://${OWNER.toLowerCase()}.github.io/${REPO}/`;
const treeUrl=`https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`;
const folders={"study-material/general-awareness/":"General Awareness","study-material/english/":"English","study-material/reasoning/":"Reasoning","study-material/numerical-ability/":"Numerical Ability","study-material/computer/":"Computer","pyq/":"Previous Papers"};
let allPdfs=[],recentPaths=new Set();
let downloadTimerInterval=null,pendingDownloadUrl="",pendingDownloadTitle="";
let viewerPdfDoc=null,viewerPageNum=1,viewerUrl="",viewerObserver=null,viewerRenderQueue=[],viewerActiveRenders=0;
const MAX_CONCURRENT_RENDERS=2;
const $=s=>document.querySelector(s);
function esc(s){return String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function prettyName(path){return path.split("/").pop().replace(/\.pdf$/i,"").replace(/[-_]/g," ");}
function category(path){const folder=Object.keys(folders).find(k=>path.startsWith(k));return folder?folder.replace(/^study-material\//,"").replace(/\/$/,""):"other";}
function materialSection(path){if(!path.startsWith("study-material/general-awareness/"))return folders[Object.keys(folders).find(k=>path.startsWith(k))]||"Study material";const sub=path.slice("study-material/general-awareness/".length).split("/")[0];const names={history:"History",geography:"Geography","political-science":"Political Science"};return sub&&sub.toLowerCase().endsWith(".pdf")?"General Awareness":`General Awareness · ${names[sub]||sub.replace(/[-_]/g," ").replace(/\b\w/g,c=>c.toUpperCase())}`;}
function pdfRawUrl(path){return `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path.split("/").map(encodeURIComponent).join("/")}`;}
function shareData(title,url){if(navigator.share){navigator.share({title,text:`${title} — JKSSB MTS Study Hub`,url}).catch(()=>{});}else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(url).then(()=>alert("Link copied! Share it with your friends."),()=>prompt("Copy this link:",url));}else prompt("Copy this link:",url);}
function shareMaterial(path){const url=new URL(SITE_URL);url.searchParams.set("material",path);url.hash="materials";shareData(prettyName(path),url.toString());}
function renderRecentPopup(){const box=$("#recentMaterialPopup");if(!box)return;const newest=allPdfs.find(f=>recentPaths.has(f.path));if(!newest){box.hidden=true;box.innerHTML="";return;}const title=prettyName(newest.path),url=pdfRawUrl(newest.path);box.hidden=false;box.innerHTML=`<div><span class="new-badge">NEW</span><b> Recently uploaded material</b><p>${esc(title)} is now available. Open it from the study library.</p></div><div class="recent-popup-actions"><button class="mini-btn primary" data-download="${encodeURIComponent(url)}" data-title="${esc(title)}">Download PDF</button><button class="mini-btn" id="dismissRecent">✕</button></div>`;$("#dismissRecent")?.addEventListener("click",()=>{box.hidden=true;});box.querySelector("[data-download]")?.addEventListener("click",b=>startDownloadTimer(decodeURIComponent(b.currentTarget.dataset.download),b.currentTarget.dataset.title));}
function bindPdfCardActions(){
 document.querySelectorAll("[data-preview]").forEach(b=>b.addEventListener("click",()=>openPreview(decodeURIComponent(b.dataset.preview),b.dataset.title)));
 document.querySelectorAll("[data-download]").forEach(b=>b.addEventListener("click",()=>startDownloadTimer(decodeURIComponent(b.dataset.download),b.dataset.title)));
 document.querySelectorAll("[data-share]").forEach(b=>b.addEventListener("click",()=>shareMaterial(decodeURIComponent(b.dataset.share))));
}
function renderPdfs(){
 const filter=$("#subjectFilter")?.value||"all";const items=allPdfs.filter(f=>filter==="all"||category(f.path)===filter);
 const selectedName=filter==="all"?"All study materials":(folders[filter==="pyq"?"pyq/":`study-material/${filter}/`]||"Study materials");
 if($("#libraryTitle"))$("#libraryTitle").textContent=selectedName;
 if($("#libraryHint"))$("#libraryHint").textContent=filter==="all"?"Browse PDFs organised by subject.":`Showing resources for ${selectedName}.`;
 document.querySelectorAll(".subject-card").forEach(card=>card.classList.toggle("selected",card.dataset.subject===filter));
 if($("#pdfCount"))$("#pdfCount").textContent=allPdfs.length;
 renderRecentPopup();
 if($("#pdfStatus"))$("#pdfStatus").textContent=items.length?`${items.length} PDF resource(s) found in ${selectedName}.`:(filter==="all"?"No PDF files found yet. Upload PDFs to the subject folders in GitHub.":`No PDFs found in ${selectedName} yet. Upload PDF files into its GitHub folder.`);
 if($("#pdfList"))$("#pdfList").innerHTML=items.map(f=>{const url=pdfRawUrl(f.path),title=prettyName(f.path),isNew=recentPaths.has(f.path);return `<article class="pdf-card ${isNew?'recent-material':''}"><div class="pdf-meta"><b>${esc(title)} ${isNew?'<span class="new-badge">NEW</span>':''}</b><small>${esc(materialSection(f.path))}</small></div><div class="pdf-actions"><button class="mini-btn primary" data-preview="${encodeURIComponent(url)}" data-title="${esc(title)}">Preview</button><button class="mini-btn" data-download="${encodeURIComponent(url)}" data-title="${esc(title)}">Download</button><button class="mini-btn share-material" data-share="${encodeURIComponent(f.path)}">Share</button></div>${isNew?'<div class="recent-note">✨ Recently uploaded material</div>':''}</article>`}).join("");
 bindPdfCardActions();
 const requested=new URLSearchParams(location.search).get("material");if(requested){const found=items.find(f=>f.path===requested)||allPdfs.find(f=>f.path===requested);if(found){if($("#subjectFilter"))$("#subjectFilter").value=category(found.path)==="other"?"pyq":category(found.path);renderPdfsNoRequest();const card=[...document.querySelectorAll(".pdf-card")].find(el=>el.querySelector(".pdf-meta b")?.textContent.includes(prettyName(found.path)));card?.scrollIntoView({behavior:"smooth",block:"center"});if(card){card.classList.add("shared-highlight");setTimeout(()=>card.classList.remove("shared-highlight"),5000);}history.replaceState({},"",location.pathname+location.hash);}}
}
function renderPdfsNoRequest(){const p=new URLSearchParams(location.search);p.delete("material");const old=location.search;history.replaceState({},"",location.pathname+(p.toString()?`?${p}`:"")+location.hash);renderPdfsCore();history.replaceState({},"",location.pathname+old+location.hash);}
function renderPdfsCore(){const filter=$("#subjectFilter")?.value||"all",items=allPdfs.filter(f=>filter==="all"||category(f.path)===filter);const selectedName=filter==="all"?"All study materials":(folders[filter==="pyq"?"pyq/":`study-material/${filter}/`]||"Study materials");if($("#libraryTitle"))$("#libraryTitle").textContent=selectedName;if($("#libraryHint"))$("#libraryHint").textContent=`Showing resources for ${selectedName}.`;if($("#pdfCount"))$("#pdfCount").textContent=allPdfs.length;if($("#pdfStatus"))$("#pdfStatus").textContent=`${items.length} PDF resource(s) found in ${selectedName}.`;
 if($("#pdfList"))$("#pdfList").innerHTML=items.map(f=>{const url=pdfRawUrl(f.path),title=prettyName(f.path),isNew=recentPaths.has(f.path);return `<article class="pdf-card ${isNew?'recent-material':''}"><div class="pdf-meta"><b>${esc(title)} ${isNew?'<span class="new-badge">NEW</span>':''}</b><small>${esc(materialSection(f.path))}</small></div><div class="pdf-actions"><button class="mini-btn primary" data-preview="${encodeURIComponent(url)}" data-title="${esc(title)}">Preview</button><button class="mini-btn" data-download="${encodeURIComponent(url)}" data-title="${esc(title)}">Download</button><button class="mini-btn share-material" data-share="${encodeURIComponent(f.path)}">Share</button></div>${isNew?'<div class="recent-note">✨ Recently uploaded material</div>':''}</article>`}).join("");
 bindPdfCardActions();}
async function loadRecentMaterials(){try{const r=await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/commits?per_page=8`);if(!r.ok)return;const commits=await r.json();const cutoff=Date.now()-7*86400000;for(const c of commits.slice(0,5)){if(new Date(c.commit?.committer?.date||c.commit?.author?.date||0).getTime()<cutoff)continue;const d=await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/commits/${c.sha}`);if(!d.ok)continue;const detail=await d.json();for(const f of detail.files||[]){if(f.filename?.toLowerCase().endsWith(".pdf"))recentPaths.add(f.filename);}}}catch(e){}}
async function loadPdfs(){
 if($("#pdfStatus"))$("#pdfStatus").textContent="Loading PDFs from GitHub…";
 try{
  const [res]=await Promise.all([fetch(treeUrl),loadRecentMaterials()]);
  if(!res.ok)throw Error("GitHub API response "+res.status);
  const data=await res.json();
  allPdfs=(data.tree||[]).filter(x=>x.type==="blob"&&x.path.toLowerCase().endsWith(".pdf")&&Object.keys(folders).some(k=>x.path.startsWith(k))).map(x=>({path:x.path}));
  renderPdfs();
 }catch(e){
  try{
   const mRes=await fetch("data/materials.json?v="+Date.now(),{cache:"no-store"});
   if(mRes.ok){
    const mData=await mRes.json();
    const list=Array.isArray(mData.pdfs)?mData.pdfs:[];
    if(list.length){allPdfs=list.map(x=>typeof x==="string"?{path:x}:x);renderPdfs();return;}
   }
  }catch(_){}
  if($("#pdfCount"))$("#pdfCount").textContent="0";
  if($("#pdfStatus"))$("#pdfStatus").textContent="GitHub API limit reached or repo unreachable. Tap Refresh PDF list to retry.";
  if($("#pdfList"))$("#pdfList").innerHTML="";
 }
}

function openPreview(url,title){
 const target=`viewer.html?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title||"PDF Preview")}`;
 location.href=target;
}

function stopDownloadTimer(){
 if(downloadTimerInterval){clearInterval(downloadTimerInterval);downloadTimerInterval=null;}
 const modal=$("#downloadTimerModal");
 if(modal){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");}
}

function startDownloadTimer(url,title){
 pendingDownloadUrl=url;
 pendingDownloadTitle=(title||"study-material")+".pdf";
 const modal=$("#downloadTimerModal");
 if(!modal){window.open(url,"_blank","noopener");return;}
 const totalSeconds=10;
 let remaining=totalSeconds;
 const steps=["Converting PDF stream…","Encoding study pages…","Optimizing file blocks…","Finalizing download link…"];
 $("#downloadTimerTitle").textContent=title||"Preparing PDF Download";
 $("#downloadCountdown").textContent=`${remaining}s`;
 $("#downloadConversionStatus").textContent=steps[0];
 $("#downloadProgressBar").style.width="10%";
 const btn=$("#finalDownloadBtn");
 btn.textContent=`Download now (${remaining}s)`;
 btn.classList.add("disabled-btn");
 btn.setAttribute("aria-disabled","true");
 btn.removeAttribute("href");
 btn.removeAttribute("download");
 modal.classList.add("open");
 modal.setAttribute("aria-hidden","false");
 if(downloadTimerInterval)clearInterval(downloadTimerInterval);
 downloadTimerInterval=setInterval(()=>{
  remaining-=1;
  const elapsed=totalSeconds-remaining;
  const pct=Math.min(100,Math.round((elapsed/totalSeconds)*100));
  $("#downloadProgressBar").style.width=`${pct}%`;
  $("#downloadConversionStatus").textContent=steps[Math.min(steps.length-1,Math.floor(elapsed/3))];
  if(remaining>0){
   $("#downloadCountdown").textContent=`${remaining}s`;
   btn.textContent=`Download now (${remaining}s)`;
  }else{
   clearInterval(downloadTimerInterval);
   downloadTimerInterval=null;
   $("#downloadCountdown").textContent="0s";
   $("#downloadConversionStatus").textContent="Data conversion complete. Ready to download.";
   btn.textContent="Download now";
   btn.href=pendingDownloadUrl;
   btn.setAttribute("download",pendingDownloadTitle);
   btn.target="_blank";
   btn.rel="noopener";
   btn.classList.remove("disabled-btn");
   btn.setAttribute("aria-disabled","false");
  }
 },1000);
}

$("#closeDownloadTimer")?.addEventListener("click",stopDownloadTimer);
$("#cancelDownloadTimer")?.addEventListener("click",stopDownloadTimer);
$("#downloadTimerModal")?.addEventListener("click",e=>{if(e.target.id==="downloadTimerModal")stopDownloadTimer();});
$("#finalDownloadBtn")?.addEventListener("click",()=>{if(!$("#finalDownloadBtn").classList.contains("disabled-btn"))setTimeout(stopDownloadTimer,400);});

async function renderSlotCanvas(slot,docRef,containerWidth){
 if(!slot||slot.dataset.rendered==="1"||slot.dataset.rendering==="1"||viewerPdfDoc!==docRef)return;
 slot.dataset.rendering="1";
 const num=Number(slot.dataset.page)||1;
 try{
  const page=await docRef.getPage(num);
  if(viewerPdfDoc!==docRef)return;
  const unscaled=page.getViewport({scale:1});
  const scale=Math.min(1.35,containerWidth/unscaled.width);
  const viewport=page.getViewport({scale});
  const canvas=document.createElement("canvas");
  canvas.width=Math.floor(viewport.width);
  canvas.height=Math.floor(viewport.height);
  slot.style.height=`${canvas.height}px`;
  await page.render({canvasContext:canvas.getContext("2d"),viewport}).promise;
  if(viewerPdfDoc!==docRef)return;
  slot.innerHTML="";
  slot.appendChild(canvas);
  slot.dataset.rendered="1";
 }finally{
  slot.dataset.rendering="0";
 }
}

function drainViewerQueue(docRef,containerWidth){
 while(viewerActiveRenders<MAX_CONCURRENT_RENDERS&&viewerRenderQueue.length){
  const slot=viewerRenderQueue.shift();
  if(!slot||slot.dataset.rendered==="1"||slot.dataset.rendering==="1")continue;
  viewerActiveRenders++;
  renderSlotCanvas(slot,docRef,containerWidth)
   .catch(()=>{})
   .finally(()=>{
    viewerActiveRenders--;
    drainViewerQueue(docRef,containerWidth);
   });
 }
}

function enqueueViewerSlot(slot,docRef,containerWidth){
 if(!slot||slot.dataset.rendered==="1"||slot.dataset.rendering==="1")return;
 if(!viewerRenderQueue.includes(slot))viewerRenderQueue.push(slot);
 drainViewerQueue(docRef,containerWidth);
}

function setupViewerLazyObserver(wrap,docRef,containerWidth){
 if(viewerObserver){viewerObserver.disconnect();viewerObserver=null;}
 const slots=[...wrap.querySelectorAll(".pdf-page-slot[data-page]")];
 if(!slots.length||typeof IntersectionObserver==="undefined")return;
 viewerObserver=new IntersectionObserver(entries=>{
  let best=null;
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   enqueueViewerSlot(entry.target,docRef,containerWidth);
   if(!best||entry.intersectionRatio>best.intersectionRatio)best=entry;
  }
  if(best){
   const num=Number(best.target.dataset.page)||1;
   viewerPageNum=num;
   if($("#viewerPageInfo"))$("#viewerPageInfo").textContent=`Page ${num} of ${docRef.numPages} · Swipe up/down`;
  }
 },{root:wrap,rootMargin:"600px 0px",threshold:[0.05,0.35,0.7]});
 slots.forEach(s=>viewerObserver.observe(s));
}

async function renderAllViewerPages(){
 const wrap=$("#viewerCanvasWrap");
 if(!viewerPdfDoc||!wrap)return;
 viewerRenderQueue=[];
 viewerActiveRenders=0;
 const docRef=viewerPdfDoc;
 const containerWidth=Math.max(260,wrap.clientWidth-24);
 const firstPage=await docRef.getPage(1);
 const firstViewport=firstPage.getViewport({scale:Math.min(1.35,containerWidth/firstPage.getViewport({scale:1}).width)});
 const estimatedHeight=Math.max(360,Math.floor(firstViewport.height));

 wrap.innerHTML="";
 const slots=[];
 for(let num=1;num<=docRef.numPages;num++){
  const slot=document.createElement("div");
  slot.className="pdf-page-slot";
  slot.dataset.page=String(num);
  slot.style.height=`${estimatedHeight}px`;
  slot.textContent=num===1?"Rendering page 1…":`Page ${num}`;
  wrap.appendChild(slot);
  slots.push(slot);
 }

 setupViewerLazyObserver(wrap,docRef,containerWidth);
 if($("#viewerPageInfo"))$("#viewerPageInfo").textContent=`Page 1 of ${docRef.numPages} · Swipe up/down`;
 await renderSlotCanvas(slots[0],docRef,containerWidth);
 for(let i=1;i<Math.min(slots.length,3);i++)enqueueViewerSlot(slots[i],docRef,containerWidth);
}

async function initViewerPage(){
 const wrap=$("#viewerCanvasWrap");
 if(!wrap)return;
 const params=new URLSearchParams(location.search);
 viewerUrl=params.get("url")||"";
 const title=params.get("title")||"PDF Preview";
 document.title=`${title} | JKSSB MTS`;
 if($("#viewerTitle"))$("#viewerTitle").textContent=title;
 $("#viewerBackBtn")?.addEventListener("click",()=>{
  if(history.length>1&&document.referrer.includes(location.host))history.back();
  else location.href="index.html#materials";
 });
 $("#viewerDownloadBtn")?.addEventListener("click",()=>{
  if(viewerUrl)startDownloadTimer(viewerUrl,title);
 });
 if(!viewerUrl){wrap.innerHTML=`<div class="pdf-viewer-status">No PDF selected.</div>`;return;}
 wrap.innerHTML=`<div class="pdf-viewer-status">Opening PDF…</div>`;
 try{
  if(!window.pdfjsLib)throw Error("PDF.js unavailable");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const loadingTask=window.pdfjsLib.getDocument({url:viewerUrl,disableAutoFetch:true,disableStream:false});
  viewerPdfDoc=await loadingTask.promise;
  await renderAllViewerPages();
 }catch(_){
  wrap.hidden=true;
  const frame=$("#viewerIframe");
  if(frame){frame.hidden=false;frame.src=viewerUrl+"#toolbar=1&navpanes=0";}
  if($("#viewerPageInfo"))$("#viewerPageInfo").textContent="Embedded browser preview";
 }
}

if(document.body.classList.contains("viewer-page")){
 if(localStorage.getItem("jkssb-theme")==="dark")document.body.classList.add("dark-mode");
 initViewerPage();
}else{
 $("#closePdf")?.addEventListener("click",()=>{$("#pdfModal").classList.remove("open");$("#pdfModal").setAttribute("aria-hidden","true");$("#pdfFrame").src="about:blank";});
 $("#pdfModal")?.addEventListener("click",e=>{if(e.target.id==="pdfModal"){$("#pdfModal").classList.remove("open");$("#pdfModal").setAttribute("aria-hidden","true");$("#pdfFrame").src="about:blank";}});
 $("#subjectFilter")?.addEventListener("change",()=>{const q=new URLSearchParams(location.search);q.delete("material");history.replaceState({},"",location.pathname+(q.toString()?`?${q}`:"")+location.hash);renderPdfs();});
 $("#retryPdfs")?.addEventListener("click",loadPdfs);
 document.querySelectorAll(".subject-card").forEach(b=>b.addEventListener("click",()=>{if($("#subjectFilter"))$("#subjectFilter").value=b.dataset.subject;renderPdfs();document.querySelector(".library-panel")?.scrollIntoView({behavior:"smooth",block:"start"});}));
 $("#openPyq")?.addEventListener("click",()=>{if($("#subjectFilter"))$("#subjectFilter").value="pyq";renderPdfs();document.querySelector(".library-panel")?.scrollIntoView({behavior:"smooth",block:"start"});});
 $("#themeToggle")?.addEventListener("click",()=>{document.body.classList.toggle("dark-mode");localStorage.setItem("jkssb-theme",document.body.classList.contains("dark-mode")?"dark":"light");});
 if(localStorage.getItem("jkssb-theme")==="dark")document.body.classList.add("dark-mode");
 $("#shareWebsite")?.addEventListener("click",()=>shareData("JKSSB MTS Free Study Hub",SITE_URL));
 async function loadTests(){const host=$("#mockTestList");if(!host)return;try{const r=await fetch("data/mock-tests.json?v="+Date.now(),{cache:"no-store"});if(!r.ok)throw Error("Mock test JSON missing (HTTP "+r.status+")");const data=await r.json();const tests=Array.isArray(data.tests)?data.tests:[];const valid=tests.filter(t=>t&&t.id&&Array.isArray(t.questions)&&t.questions.length);if($("#testCount"))$("#testCount").textContent=valid.length;if(!valid.length)throw Error("No valid test entries found");host.innerHTML=valid.map((t,i)=>`<article class="mock-card clay" style="animation-delay:${i*.07}s"><div class="test-icon">📝</div><h3>${esc(t.title||`Mock Test ${i+1}`)}</h3><p>${esc(t.description||"JKSSB MTS practice test")}</p><div class="test-tags"><span>⏱ ${Number(t.durationMinutes)||60} min</span><span>❓ ${t.questions.length} questions</span><span>★ ${Number(t.totalMarks)||t.questions.length} marks</span></div><a class="btn btn-dark" href="test.html?id=${encodeURIComponent(t.id)}">View test & start →</a></article>`).join("");}catch(e){if($("#testCount"))$("#testCount").textContent="0";host.innerHTML=`<div class="empty-state clay">Mock tests could not load: ${esc(e.message)}. Check that <code>data/mock-tests.json</code> is valid JSON and committed to GitHub.</div>`;}}

 (function setupFeedback(){
  const form=$("#feedbackForm");if(!form)return;
  const started=$("#feedbackStartedAt"),status=$("#feedbackStatus"),frame=$("#feedbackFrame");
  if(started)started.value=String(Date.now());
  form.addEventListener("submit",e=>{
   const endpoint=form.dataset.scriptUrl||"";
   if(!endpoint||endpoint.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT")){e.preventDefault();status.textContent="Feedback is not connected yet. Add your Google Apps Script Web App URL in index.html first.";status.classList.add("error");return;}
   if(!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(endpoint)){e.preventDefault();status.textContent="Please check the Google Apps Script Web App URL.";status.classList.add("error");return;}
   form.action=endpoint;status.textContent="Submitting your feedback…";status.classList.remove("error");
   let finished=false;const onLoad=()=>{if(finished)return;finished=true;status.textContent="Thank you! Your feedback has been sent.";form.reset();if(started)started.value=String(Date.now());frame.removeEventListener("load",onLoad);};
   frame.addEventListener("load",onLoad);setTimeout(()=>{if(!finished){status.textContent="Your feedback was submitted. If you do not receive confirmation, please try again.";frame.removeEventListener("load",onLoad);}},5000);
  });
 })();
 loadPdfs();loadTests();
}
