/* Firebase count-only telemetry. Configure assets/firebase-config.js first. */
(() => {
  'use strict';
  const config=window.OMS_FIREBASE_CONFIG;
  const configured=!!(config?.apiKey&&config?.projectId&&config?.appId);
  let recorded=false,client;
  const sdk='https://www.gstatic.com/firebasejs/11.10.0/';
  async function connect(){
    if(!configured)throw Error('Firebase not configured');
    if(!client)client=(async()=>{
      const [app,auth,db]=await Promise.all([import(sdk+'firebase-app.js'),import(sdk+'firebase-auth.js'),import(sdk+'firebase-firestore.js')]);
      const instance=app.initializeApp(config,'oms-play-counter');
      const accounts=auth.getAuth(instance),store=db.getFirestore(instance);
      await auth.setPersistence(accounts,location.pathname.startsWith('/admin')?auth.inMemoryPersistence:auth.browserLocalPersistence);
      return {auth,db,accounts,store,ref:db.doc(store,'omsStats','playCount')};
    })().catch(err=>{client=null;throw err});
    return client;
  }
  async function record(){
    if(!configured||recorded)return;
    recorded=true;
    try{
      const c=await connect();
      if(!c.accounts.currentUser)await c.auth.signInAnonymously(c.accounts);
      await c.db.updateDoc(c.ref,{total:c.db.increment(1)});
    }catch(e){console.warn('Play count unavailable:',e.code||e.message)}
  }
  async function signIn(email,password){
    if(location.protocol!=='https:')throw Error('HTTPS required');
    const c=await connect();await c.auth.signInWithEmailAndPassword(c.accounts,email,password);
  }
  async function total(){
    const c=await connect(),snapshot=await c.db.getDocFromServer(c.ref);
    const n=snapshot.data()?.total;
    if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid play count');
    return n;
  }
  async function signOut(){if(client){const c=await connect();await c.auth.signOut(c.accounts)}}
  window.OMSPlayCounter=Object.freeze({configured,record,signIn,total,signOut});
})();
