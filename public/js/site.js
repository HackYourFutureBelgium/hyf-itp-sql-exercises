// Small helpers shared by every page. Read me: this is the "dynamic" part of the site.
// The HTML files themselves are plain static files; this script only fills in a few blanks.

// "a=1; b=2"  ->  { a: '1', b: '2' }   (document.cookie is the cookie header, readable from JavaScript)
function getCookies() {
  const cookies = {};
  document.cookie.split(';').forEach((part) => {
    const [name, ...rest] = part.trim().split('=');
    if (!name) return;
    const raw = rest.join('=');
    try { cookies[name] = decodeURIComponent(raw); } catch { cookies[name] = raw; }
  });
  return cookies;
}

// Writing a cookie from JavaScript (the server can also do this with a Set-Cookie header)
function setCookie(name, value) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${60 * 60 * 24 * 7}`;
}

// Never put user text in HTML without escaping it!
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Greeting under the menu, on every page
(function () {
  const el = document.getElementById('hello');
  if (!el) return;
  const { student } = getCookies();
  el.innerHTML = student
    ? `Hello <strong>${esc(student)}</strong>! (this name comes from your cookie)`
    : 'Hello stranger! (no <code>student</code> cookie yet)';
})();
