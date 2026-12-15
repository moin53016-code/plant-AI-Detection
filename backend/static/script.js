"use strict";
const $ = id => document.getElementById(id);
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
let selected = null, previewURL = null, scanController = null, scanVersion = 0, reportText = "", chatController = null, chatVersion = 0;
const show = (id, visible) => { $(id).hidden = !visible; };
function applyTheme(theme) {
  document.documentElement.dataset.cropTheme = theme;
  $("themeToggle").textContent = theme === "dark" ? "Light mode" : "Dark mode";
  $("themeToggle").setAttribute("aria-label", "Switch to " + (theme === "dark" ? "light" : "dark") + " theme");
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#111c16" : "#f4f7f2";
  try { localStorage.setItem("crop-theme", theme); } catch (_) {}
}
let theme;
try { theme = localStorage.getItem("crop-theme"); } catch (_) {}
applyTheme(theme === "dark" || theme === "light" ? theme : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("themeToggle").onclick = () => applyTheme(document.documentElement.dataset.cropTheme === "dark" ? "light" : "dark");
function clearReport() { reportText = ""; show("analysisResult", false); show("exportReport", false); show("askReport", false); $("resultContent").replaceChildren(); }
function errorText(message) { $("uploadError").textContent = message; show("uploadError", Boolean(message)); }
function stopScan() { scanVersion++; if (scanController) scanController.abort(); scanController = null; show("analysisLoading", false); $("analyzeBtn").disabled = !selected; $("analyzeLabel").textContent = "Analyze plant"; }
function releasePreview() { $("imagePreview").removeAttribute("src"); if (previewURL) URL.revokeObjectURL(previewURL); previewURL = null; }
function resetImage() { stopScan(); selected = null; releasePreview(); clearReport(); errorText(""); show("previewState", false); show("uploadEmpty", true); $("analyzeBtn").disabled = true; $("imageInput").value = ""; $("cameraInput").value = ""; }
function selectImage(file) {
  if (!file) return;
  if (!TYPES.has(file.type) || !file.size || file.size > MAX_BYTES) { errorText("Choose a non-empty JPG, PNG or WEBP image up to 10 MB."); return; }
  stopScan(); clearReport(); releasePreview(); selected = file; errorText("");
  previewURL = URL.createObjectURL(file); $("imagePreview").src = previewURL; $("fileName").textContent = file.name;
  show("previewState", true); show("uploadEmpty", false); $("analyzeBtn").disabled = false;
}
$("imagePreview").addEventListener("error", () => { if (!selected) return; resetImage(); errorText("This image could not be opened. Try another photo."); });
for (const id of ["imageInput","cameraInput"]) $(id).addEventListener("change", e => { selectImage(e.target.files[0]); e.target.value = ""; });
$("chooseImageBtn").onclick = $("changeImageBtn").onclick = () => $("imageInput").click();
$("cameraBtn").onclick = () => $("cameraInput").click();
$("removeImageBtn").onclick = resetImage;
for (const event of ["dragenter","dragover"]) $("uploadArea").addEventListener(event,e=>{e.preventDefault();$("uploadArea").classList.add("dragover");});
for (const event of ["dragleave","drop"]) $("uploadArea").addEventListener(event,e=>{e.preventDefault();$("uploadArea").classList.remove("dragover");});
$("uploadArea").addEventListener("drop",e=>selectImage(e.dataTransfer.files[0]));
async function requestJSON(url, options) {
  const response = await fetch(url, options);
  let data;
  try { data = await response.json(); } catch (_) { throw new Error("The server returned an unexpected response. Please try again."); }
  if (!response.ok || !data.success) throw new Error(typeof data.error === "string" ? data.error : "Request failed. Please try again.");
  return data;
}
function friendly(error) { return error instanceof TypeError ? "Cannot reach the Crop AI server. Check your connection." : error.message || "Something went wrong. Please try again."; }
const labels = ["Plant Name","Scientific Name","Plant Description","Disease Name","Disease Scientific Name / Pathogen","Disease Description","Confidence","Symptoms","How It Happens","Treatment","Future Prevention","AI Assessment"];
function parseReport(raw) {
  const fields = new Map(); let current = null;
  for (const line of raw.split(/\r?\n/)) {
    const clean = line.replace(/^\s*#{1,6}\s*/, "").replace(/\*\*/g, "").trim();
    const label = labels.find(x => clean.toLowerCase().startsWith(x.toLowerCase() + ":"));
    if (label) { current = label; fields.set(label, clean.slice(label.length+1).trim()); }
    else if (current && clean) fields.set(current, (fields.get(current) + "\n" + clean).trim());
  }
  return fields;
}
function renderReport(raw) {
  if (typeof raw !== "string" || !raw.trim()) throw new Error("The AI returned an empty analysis. Try again.");
  const invalid = raw.trim().toUpperCase() === "INVALID_IMAGE";
  $("resultTitle").textContent = invalid ? "No plant recognized" : "Plant health assessment";
  const content = $("resultContent"); content.replaceChildren();
  if (invalid) { const p = document.createElement("p"); p.className="plain-report";p.textContent="This photo does not appear to show a plant or crop. Try a clear leaf, stem or fruit photo.";content.append(p);show("analysisResult",true);return; }
  const fields = parseReport(raw);
  if (fields.size >= 2) {
    const grid = document.createElement("div"); grid.className="report-grid";
    const order = ["Plant Name","Disease Name","Confidence","Scientific Name","Disease Scientific Name / Pathogen","Symptoms","Plant Description","Disease Description","How It Happens","Treatment","Future Prevention","AI Assessment"];
    for (const label of order) {
      const value=fields.get(label);if (!value) continue;
      const tile=document.createElement("section");tile.className="report-tile";
      if (["Plant Name","Disease Name"].includes(label)) tile.classList.add("key");
      if (["Symptoms","Plant Description","Disease Description","How It Happens","Treatment","Future Prevention","AI Assessment"].includes(label)) tile.classList.add("wide");
      const heading=document.createElement("h5"), p=document.createElement("p");
      heading.textContent=label==="Confidence"?"AI self-reported confidence (not validated)":label;
      p.textContent=value;tile.append(heading,p);grid.append(tile);
    }
    content.append(grid);
  } else {const p=document.createElement("p");p.className="plain-report";p.textContent=raw;content.append(p);}
  reportText=raw;show("exportReport",true);show("askReport",true);show("analysisResult",true);
}
$("cancelScan").onclick = () => { stopScan(); errorText("Scan canceled. You can try again."); };
$("analyzeBtn").onclick = async () => {
  if (!selected || scanController) return;
  clearReport();errorText("");const version=++scanVersion;const controller=new AbortController();scanController=controller;
  const timer=setTimeout(()=>controller.abort(),125000);
  $("analyzeBtn").disabled=true;$("analyzeLabel").textContent="Analyzing…";show("analysisLoading",true);
  const form=new FormData();form.append("image",selected);
  try {const data=await requestJSON("/api/analyze/",{method:"POST",body:form,signal:controller.signal});if(version===scanVersion){renderReport(data.result);$("analysisResult").scrollIntoView({block:"nearest"});}}
  catch(e){if(version===scanVersion)errorText(e.name==="AbortError"?"The scan took too long. Please retry.":friendly(e));}
  finally{clearTimeout(timer);if(version===scanVersion){scanController=null;show("analysisLoading",false);$("analyzeBtn").disabled=!selected;$("analyzeLabel").textContent="Analyze plant";}}
};
$("exportReport").onclick=()=>{if(!reportText)return;const blob=new Blob(["Crop AI — Preliminary plant assessment\n\n"+reportText+"\n\nAI self-reported confidence is not a validated probability. Confirm with an agricultural expert."],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="crop-ai-report.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
function addMessage(role,text,failed=false){const item=document.createElement("div");item.className="message "+role+(failed?" failed":"");if(role==="ai"){const avatar=document.createElement("span");avatar.className="avatar";avatar.textContent="✳";avatar.setAttribute("aria-hidden","true");item.append(avatar);}const box=document.createElement("div"),name=document.createElement("strong"),p=document.createElement("p");name.textContent=role==="ai"?"Crop AI":"You";p.textContent=text;box.append(name,p);item.append(box);$("chatMessages").append(item);$("chatMessages").scrollTop=$("chatMessages").scrollHeight;}
function chatBusy(busy){$("sendChatBtn").disabled=busy;$("chatInput").disabled=busy;show("chatLoading",busy);document.querySelectorAll(".chip").forEach(x=>x.disabled=busy);$("askReport").disabled=busy;}
async function sendChat(message, context=""){
  if(chatController||!message.trim())return;
  const combined=context?("Current preliminary plant report:\n"+context.slice(0,3000)+"\n\nQuestion: "+message):message;
  addMessage("user",message);$("chatInput").value="";chatBusy(true);
  const version=++chatVersion,controller=new AbortController();chatController=controller;const timer=setTimeout(()=>controller.abort(),125000);
  try{const data=await requestJSON("/api/chat/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:combined}),signal:controller.signal});if(version===chatVersion){if(typeof data.answer!=="string"||!data.answer.trim())throw new Error("The AI returned no answer.");addMessage("ai",data.answer);}}
  catch(e){if(version===chatVersion)addMessage("ai",e.name==="AbortError"?"The request timed out. Please try again.":friendly(e),true);}
  finally{clearTimeout(timer);if(version===chatVersion){chatController=null;chatBusy(false);$("chatInput").focus();}}
}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();sendChat($("chatInput").value.trim());});
$("chatInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();$("chatForm").requestSubmit();}});
document.querySelectorAll(".chip").forEach(btn=>btn.onclick=()=>{$("chatInput").value=btn.dataset.prompt;$("chatInput").focus();});
$("askReport").onclick=()=>{if(reportText)sendChat("What are the safest next steps for this plant?",reportText);};
$("clearChat").onclick=()=>{chatVersion++;if(chatController)chatController.abort();chatController=null;chatBusy(false);$("chatMessages").replaceChildren();addMessage("ai","Hello! Tell me what you are growing and how I can help.");$("chatInput").value="";};
