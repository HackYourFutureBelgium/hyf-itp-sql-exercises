// Dynamic part of books.html, step by step:
async function start() {
  // 1. Read the querystring (the part of the URL after the ?)
  const genre = new URLSearchParams(location.search).get('genre');

  // 2. Ask the server for all books (JSON)
  const all = await (await fetch('/api/books', { cache: 'no-store' })).json();

  // 3. Filter in JavaScript
  const shown = genre ? all.filter((b) => b.genre.toLowerCase() === genre.toLowerCase()) : all;
  const genres = [...new Set(all.map((b) => b.genre))];

  // 4. Fill in the page
  document.title = genre ? `Books: ${genre}` : 'All books';
  document.getElementById('title').textContent = genre ? `Books in genre: ${genre}` : 'All books';
  document.getElementById('current-url').textContent = location.pathname + location.search;
  document.getElementById('current-qs').textContent = genre ? `genre=${genre}` : '(none)';
  document.getElementById('genre-links').innerHTML = genres
    .map((g) => `<a href="/books.html?genre=${encodeURIComponent(g)}">${esc(g)}</a>`).join(' | ');

  // 5. Remember the genre in a cookie (the Home page reads it)
  if (genre) {
    setCookie('last_genre', genre);
    document.getElementById('cookie-note').innerHTML =
      `We also saved <code>last_genre=${esc(genre)}</code> in a cookie. Check the <a href="/index.html">Home page</a>.`;
  }

  document.getElementById('books').innerHTML = shown.length
    ? `<table><thead><tr><th>id</th><th>title</th><th>author</th><th>genre</th><th>year</th><th>pages</th></tr></thead><tbody>` +
      shown.map((b) => `<tr><td>${b.id}</td><td>${esc(b.title)}</td><td>${esc(b.author)}</td>
        <td><a href="/books.html?genre=${encodeURIComponent(b.genre)}">${esc(b.genre)}</a></td>
        <td>${b.year}</td><td>${b.pages}</td></tr>`).join('') +
      '</tbody></table>'
    : '<p><em>No books found.</em></p>';
}
start().catch((e) => { document.getElementById('books').textContent = 'Could not load books: ' + e.message; });
