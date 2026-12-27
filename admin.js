import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, doc, updateDoc, deleteDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";
import { firebaseConfig, ADMIN_EMAIL } from "./firebase-config.js";

const $ = id => document.getElementById(id);
const loginPanel=$("loginPanel"), dashboard=$("dashboard"), loginStatus=$("loginStatus");
let auth, db, storage, currentUser, items=[];
const provider = new GoogleAuthProvider();
provider.setCustomParameters({prompt:"select_account"});

function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function setStatus(id,msg,isError=false){$(id).textContent=msg;$(id).classList.toggle("error",isError);}
function resetForm(){ $("liveryForm").reset(); $("editingId").value=""; $("formTitle").textContent="Add a Livery"; $("saveButton").textContent="Publish Livery"; $("cancelEdit").hidden=true; }
function isConfigured(){return !firebaseConfig.apiKey.startsWith("PASTE_") && !ADMIN_EMAIL.includes("YOUR_");}

if (!isConfigured()) {
  $("googleLogin").disabled=true;
  setStatus("loginStatus","Setup needed: add your Firebase web config and admin email in firebase-config.js.",true);
} else {
  const app=initializeApp(firebaseConfig); auth=getAuth(app); db=getFirestore(app); storage=getStorage(app);
  $("googleLogin").addEventListener("click",async()=>{try{setStatus("loginStatus","Opening Google sign-in…");await signInWithPopup(auth,provider);}catch(e){setStatus("loginStatus",e.message,true);}});
  $("logout").addEventListener("click",()=>signOut(auth));
  onAuthStateChanged(auth,async user=>{
    currentUser=user;
    if(user && user.email && user.email.toLowerCase()===ADMIN_EMAIL.toLowerCase()){
      loginPanel.hidden=true;dashboard.hidden=false;$("signedInAs").textContent=`Signed in as ${user.email}`;await loadItems();
    }else{
      dashboard.hidden=true;loginPanel.hidden=false;
      if(user){setStatus("loginStatus","This Google account is not authorized as the site admin. Sign out and use the authorized account.",true);await signOut(auth);}
    }
  });
}

async function loadItems(){
  try{const snap=await getDocs(query(collection(db,"liveries"),orderBy("createdAt","desc")));items=snap.docs.map(d=>({id:d.id,...d.data()}));renderAdmin();}
  catch(e){$("adminItems").textContent="Could not load listings: "+e.message;}
}
function renderAdmin(){
  $("adminItems").innerHTML=items.length?items.map(x=>`<article class="manage-row">
    ${x.imageUrl?`<img src="${esc(x.imageUrl)}" alt="">`:`<div class="manage-placeholder">🚌</div>`}
    <div class="manage-info"><b>${esc(x.title)}</b><span>${esc(x.description||"No description")}</span></div>
    <div class="manage-actions"><button class="small-button" data-edit="${esc(x.id)}">Edit</button><button class="small-button danger" data-delete="${esc(x.id)}">Delete</button></div>
  </article>`).join(""):'<p class="muted">No liveries yet. Add your first one above.</p>';
  $("adminItems").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>startEdit(b.dataset.edit)));
  $("adminItems").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>removeItem(b.dataset.delete)));
}
function startEdit(id){
  const x=items.find(v=>v.id===id);if(!x)return;
  $("editingId").value=id;$("title").value=x.title||"";$("description").value=x.description||"";$("downloadUrl").value=x.downloadUrl||"";
  $("formTitle").textContent="Edit Livery";$("saveButton").textContent="Save Changes";$("cancelEdit").hidden=false;
  $("liveryForm").scrollIntoView({behavior:"smooth",block:"start"});
}
$("cancelEdit").addEventListener("click",resetForm);

$("liveryForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!currentUser)return;
  const title=$("title").value.trim(),description=$("description").value.trim(),downloadUrl=$("downloadUrl").value.trim(),file=$("imageFile").files[0],id=$("editingId").value;
  if(!/^https?:\/\//i.test(downloadUrl)){setStatus("formStatus","Enter a valid http/https download link.",true);return;}
  if(file && !["image/jpeg","image/png","image/webp"].includes(file.type)){setStatus("formStatus","Choose a JPG, PNG or WebP image.",true);return;}
  if(file && file.size>5*1024*1024){setStatus("formStatus","Image must be 5 MB or smaller.",true);return;}
  $("saveButton").disabled=true;setStatus("formStatus","Saving livery…");
  try{
    let imageUrl=items.find(x=>x.id===id)?.imageUrl||"",imagePath=items.find(x=>x.id===id)?.imagePath||"";
    if(file){
      const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
      imagePath=`liveries/${Date.now()}_${safeName}`;
      const fileRef=ref(storage,imagePath);
      await uploadBytes(fileRef,file,{contentType:file.type});
      imageUrl=await getDownloadURL(fileRef);
    }
    const data={title,description,downloadUrl,imageUrl,imagePath,updatedAt:serverTimestamp()};
    if(id){await updateDoc(doc(db,"liveries",id),data);}
    else{await addDoc(collection(db,"liveries"),{...data,createdAt:serverTimestamp()});}
    resetForm();setStatus("formStatus","Livery saved successfully.");await loadItems();
  }catch(err){setStatus("formStatus",err.message,true);}
  finally{$("saveButton").disabled=false;}
});

async function removeItem(id){
  const item=items.find(x=>x.id===id);if(!item||!confirm(`Delete "${item.title}"? This cannot be undone.`))return;
  try{
    await deleteDoc(doc(db,"liveries",id));
    if(item.imagePath){try{await deleteObject(ref(storage,item.imagePath));}catch(e){/* document deletion remains complete */}}
    await loadItems();
  }catch(e){alert("Delete failed: "+e.message);}
}
