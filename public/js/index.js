// Dynamic part of index.html: read the cookies with JavaScript and fill in the blanks.
const cookies = getCookies();

document.getElementById('last-genre').innerHTML = cookies.last_genre
  ? `<p>The last genre you looked at was
       <a href="/books.html?genre=${encodeURIComponent(cookies.last_genre)}"><strong>${esc(cookies.last_genre)}</strong></a>.
       It was read from the <code>last_genre</code> cookie.</p>`
  : '<p>Visit the <a href="/books.html">Books</a> page and pick a genre. Then come back here.</p>';

document.getElementById('raw-cookies').textContent =
  Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ') || '(empty)';
