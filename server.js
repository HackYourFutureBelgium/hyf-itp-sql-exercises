// A tiny web server for the lesson. No npm packages needed: `node server.js`
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'books.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---------- helpers ----------
// Each student has their own data/books.json, copied from the seed on first run.
const SEED_FILE = path.join(__dirname, 'data', 'books.seed.json');
if (!fs.existsSync(DATA_FILE)) fs.copyFileSync(SEED_FILE, DATA_FILE);

const readBooks = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const writeBooks = (books) => fs.writeFileSync(DATA_FILE, JSON.stringify(books, null, 2));

// Never put user text in HTML without escaping it!
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// "a=1; b=2"  ->  { a: '1', b: '2' }
function parseCookies(header = '') {
  const cookies = {};
  header.split(';').forEach((part) => {
    const [name, ...rest] = part.trim().split('=');
    if (!name) return;
    try { cookies[name] = decodeURIComponent(rest.join('=')); } catch { cookies[name] = rest.join('='); }
  });
  return cookies;
}

const setCookie = (name, value) =>
  `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${60 * 60 * 24 * 7}`;

function readBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
  });
}

// ---------- page layout (plain HTML built on the server, no JavaScript) ----------
function page(title, content, cookies) {
  const who = cookies.student
    ? `Hello <strong>${esc(cookies.student)}</strong>! (this name comes from your cookie)`
    : `Hello stranger! (no <code>student</code> cookie yet)`;
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="stylesheet" href="/style.css">
</head><body>
<header>
  <nav>
    <a href="/">Home</a>
    <a href="/books">Books (querystring)</a>
    <a href="/add">Add a book (form)</a>
    <a href="/sql.html">SQL practice</a>
  </nav>
  <p class="hello">${who}</p>
</header>
<main>${content}</main>
</body></html>`;
}

function booksTable(books) {
  if (!books.length) return '<p><em>No books found.</em></p>';
  const rows = books.map((b) => `<tr><td>${b.id}</td><td>${esc(b.title)}</td><td>${esc(b.author)}</td>
    <td><a href="/books?genre=${encodeURIComponent(b.genre)}">${esc(b.genre)}</a></td><td>${b.year}</td><td>${b.pages}</td></tr>`).join('');
  return `<table><thead><tr><th>id</th><th>title</th><th>author</th><th>genre</th><th>year</th><th>pages</th></tr></thead>
  <tbody>${rows}</tbody></table>`;
}

// ---------- pages ----------
function homePage(cookies) {
  const last = cookies.last_genre
    ? `<p>The last genre you looked at was
         <a href="/books?genre=${encodeURIComponent(cookies.last_genre)}"><strong>${esc(cookies.last_genre)}</strong></a>.
         The server read this from the <code>last_genre</code> cookie &mdash; no JavaScript involved!</p>`
    : `<p>Visit the <a href="/books">Books</a> page and pick a genre. Then come back here.</p>`;
  return page('Home', `
    <h1>Lesson: SQL + how pages talk to each other</h1>
    <ol>
      <li><a href="/sql.html"><strong>SQL practice</strong></a> &ndash; write SQL in your browser to filter the books.</li>
      <li><a href="/books"><strong>Querystring</strong></a> &ndash; the page changes based on the part of the URL after the <code>?</code>.</li>
      <li><a href="/add"><strong>Form &amp; payload</strong></a> &ndash; send a new book to the server, which saves it to the same dataset.</li>
      <li><strong>Cookies</strong> &ndash; the server remembers small things about you (see the greeting above and below).</li>
    </ol>
    <h2>Your cookies right now</h2>
    ${last}
    <p>Raw <code>Cookie</code> header the browser sent:</p>
    <pre>${esc(Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ') || '(empty)')}</pre>
    <p>Tip: open DevTools &rarr; Application &rarr; Cookies to see them (and delete them!).</p>`, cookies);
}

function booksPage(url, cookies) {
  const genre = url.searchParams.get('genre'); // <- the querystring value
  const all = readBooks();
  const genres = [...new Set(all.map((b) => b.genre))];
  const shown = genre ? all.filter((b) => b.genre.toLowerCase() === genre.toLowerCase()) : all;
  const links = genres.map((g) => `<a href="/books?genre=${encodeURIComponent(g)}">${esc(g)}</a>`).join(' | ');
  const headers = {};
  if (genre) headers['Set-Cookie'] = setCookie('last_genre', genre); // remember it in a cookie
  const html = page(genre ? `Books: ${genre}` : 'All books', `
    <h1>${genre ? `Books in genre: ${esc(genre)}` : 'All books'}</h1>
    <p class="box">Current URL: <code>${esc(url.pathname + url.search)}</code><br>
       Querystring: <code>${genre ? `genre=${esc(genre)}` : '(none)'}</code></p>
    <p>Pick a genre: ${links} | <a href="/books">all</a></p>
    <p>Try editing the URL yourself: <code>/books?genre=Sci-Fi</code></p>
    ${genre ? `<p>We also saved <code>last_genre=${esc(genre)}</code> in a cookie. Check the <a href="/">Home page</a>.</p>` : ''}
    ${booksTable(shown)}`, cookies);
  return { html, headers };
}

function addForm(cookies) {
  return page('Add a book', `
    <h1>Add a book</h1>
    <p>This form sends a <strong>POST</strong> request. The data travels in the request <em>body</em> (the payload), not in the URL.</p>
    <form method="post" action="/add">
      <label>Your name (saved in a cookie)
        <input name="student" value="${esc(cookies.student || '')}" required></label>
      <label>Title <input name="title" required></label>
      <label>Author <input name="author" required></label>
      <label>Genre
        <select name="genre">
          <option>Fantasy</option><option>Sci-Fi</option><option>Mystery</option>
          <option>Romance</option><option>History</option>
        </select></label>
      <label>Year <input name="year" type="number" min="0" max="2100" required></label>
      <label>Pages <input name="pages" type="number" min="1" required></label>
      <button>Save book</button>
    </form>
    <p>Notice: the name field is already filled in if you have a cookie &mdash; the server wrote that into the HTML.</p>`, cookies);
}

async function handleAddPost(req, cookies) {
  const raw = await readBody(req);
  const data = Object.fromEntries(new URLSearchParams(raw));
  const year = parseInt(data.year, 10);
  const pages = parseInt(data.pages, 10);
  if (!data.title || !data.author || !data.genre || Number.isNaN(year) || Number.isNaN(pages)) {
    return { status: 400, html: page('Oops', `<h1>Missing data</h1><p><a href="/add">Go back</a></p>`, cookies) };
  }
  const books = readBooks();
  const book = {
    id: books.reduce((m, b) => Math.max(m, b.id), 0) + 1,
    title: data.title.trim(), author: data.author.trim(), genre: data.genre.trim(), year, pages,
  };
  books.push(book);
  writeBooks(books);

  const name = (data.student || '').trim();
  const newCookies = name ? { ...cookies, student: name } : cookies;
  const headers = name ? { 'Set-Cookie': setCookie('student', name) } : {};
  const html = page('Saved!', `
    <h1>Saved</h1>
    <p><strong>${esc(book.title)}</strong> was added with id ${book.id}.</p>
    <h2>The payload the browser sent</h2>
    <pre>${esc(raw)}</pre>
    <p>It is the form fields joined as <code>name=value&amp;name=value</code> (special characters are encoded).</p>
    <p><a href="/sql.html">Go to the SQL practice</a> and run <code>SELECT * FROM books</code> to find it,
       or <a href="/add">add another</a>.</p>`, newCookies);
  return { html, headers };
}

// ---------- server ----------
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const cookies = parseCookies(req.headers.cookie);
  const send = (status, body, headers = {}, type = 'text/html') => {
    res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8`, ...headers });
    res.end(body);
  };

  try {
    if (req.method === 'GET' && url.pathname === '/') return send(200, homePage(cookies));
    if (req.method === 'GET' && url.pathname === '/books') {
      const { html, headers } = booksPage(url, cookies);
      return send(200, html, headers);
    }
    if (req.method === 'GET' && url.pathname === '/add') return send(200, addForm(cookies));
    if (req.method === 'POST' && url.pathname === '/add') {
      const { status = 200, html, headers } = await handleAddPost(req, cookies);
      return send(status, html, headers);
    }
    if (req.method === 'GET' && url.pathname === '/api/books') {
      return send(200, JSON.stringify(readBooks()), { 'Cache-Control': 'no-store' }, 'application/json');
    }
    // static files from /public
    if (req.method === 'GET') {
      const file = path.join(PUBLIC_DIR, decodeURIComponent(url.pathname));
      if (file.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        return send(200, fs.readFileSync(file), {}, MIME[path.extname(file)] || 'application/octet-stream');
      }
    }
    send(404, page('Not found', '<h1>404</h1><p>Nothing here.</p>', cookies));
  } catch (err) {
    console.error(err);
    send(500, 'Server error', {}, 'text/plain');
  }
});

server.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
