// Dynamic part of saved.html: read the "last_saved" cookie the server set.
const raw = getCookies().last_saved;
let saved = null;
try { saved = JSON.parse(raw); } catch {}

document.getElementById('result').innerHTML = saved
  ? `<p><strong>${esc(saved.title)}</strong> was added with id ${esc(saved.id)}.</p>
     <h2>The payload the browser sent</h2>
     <pre>${esc(saved.payload)}</pre>
     <p>It is the form fields joined as <code>name=value&amp;name=value</code> (special characters are encoded).</p>`
  : '<p><em>Nothing saved yet (or the cookie expired). Use the <a href="/add.html">form</a> first.</em></p>';
