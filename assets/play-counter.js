/* Backend address is configured after the counting service is deployed. */
(() => {
  'use strict';
  const endpoint = '';
  let pending = null, recorded = false;
  const newId = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('');
  };
  async function send(id) {
    const response = await fetch(endpoint, {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({id}), credentials:'omit', keepalive:true,
      cache:'no-store', referrerPolicy:'no-referrer'
    });
    if (!response.ok) throw new Error('Play count unavailable');
  }
  function record() {
    if (!endpoint || pending || recorded) return;
    try {
      const id = newId();
      recorded = true;
      pending = send(id).catch(() => send(id)).catch(() => {}).finally(() => {pending = null;});
    } catch {}
  }
  window.OMSPlayCounter = Object.freeze({endpoint, record});
})();
