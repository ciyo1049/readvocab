(()=>{const users=JSON.parse(localStorage.getItem("__fakeusers")||"{}");
let cur=null;const subs=[];
const auth={get currentUser(){return cur},
 onAuthStateChanged(cb){subs.push(cb);setTimeout(()=>cb(cur),10)},
 async signInWithEmailAndPassword(e,p){const u=await window.__acct("in",e,p);if(u.err){const x=new Error(u.err);x.code=u.err;throw x}cur={uid:u.uid,email:e};subs.forEach(c=>c(cur))},
 async createUserWithEmailAndPassword(e,p){const u=await window.__acct("up",e,p);if(u.err){const x=new Error(u.err);x.code=u.err;throw x}cur={uid:u.uid,email:e};subs.forEach(c=>c(cur))},
 async signOut(){cur=null;subs.forEach(c=>c(null))},async sendPasswordResetEmail(){}};
const mkSnapDoc=(id,data)=>({id,data:()=>data,exists:!!data,metadata:{hasPendingWrites:false,fromCache:false}});
const ref=path=>({path,async set(d){await window.__cloudSet(path,JSON.parse(JSON.stringify(d)))},
  onSnapshot(opt,cb,err){let last={};let first=true;const tick=async()=>{const all=await window.__cloudList(path);
    const isDoc=path.split("/").length%2===0;
    if(isDoc){const d=all[path]||null;const s=JSON.stringify(d);if(first||s!==last.v){last.v=s;cb(mkSnapDoc(path,d))}first=false;return}
    const changes=[];for(const[p,d]of Object.entries(all)){if(p.split("/").slice(0,-1).join("/")!==path)continue;const s=JSON.stringify(d);if(last[p]!==s){changes.push({type:"modified",doc:mkSnapDoc(p.split("/").pop(),d)});last[p]=s}}
    if(first||changes.length)cb({docChanges:()=>changes,metadata:{fromCache:false,hasPendingWrites:false}});first=false};
    tick();const h=setInterval(tick,300);return()=>clearInterval(h)}});
const fdb={doc:p=>ref(p),collection:p=>({doc:id=>ref(p+"/"+id),onSnapshot:(...a)=>ref(p).onSnapshot(...a)}),enablePersistence:async()=>{}};
window.firebase={initializeApp(){},auth:()=>auth,firestore:()=>fdb};})();
