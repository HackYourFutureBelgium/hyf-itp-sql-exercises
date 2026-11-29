// A tiny web server for the lesson. No npm packages needed: `node server.js`
// Every page is a static HTML file in /public. The server only:
//   1. serves those files,
//   2. gives the list of books as JSON (GET /api/books),
//   3. receives the form (POST /add), saves the book and redirects to /saved.html.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'books.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Each student has their own data/books.json, copied from the seed on first run.
const SEED_FILE = path.join(__dirname, 'data', 'books.seed.json');
if (!fs.existsSync(DATA_FILE)) fs.copyFileSync(SEED_FILE, DATA_FILE);

const readBooks = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const writeBooks = (books) => fs.writeFileSync(DATA_FILE, JSON.stringify(books, null, 2));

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

// No HttpOnly on purpose: the pages read these cookies with JavaScript.
const setCookie = (name, value, maxAge = 60 * 60 * 24 * 7) =>
  `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}`;

function readBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
  });
}

// Old addresses keep working: they redirect to the real HTML files.
const REDIRECTS = { '/': '/index.html', '/books': '/books.html', '/add': '/add.html' };

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };

function sendFile(res, status, file) {
  const type = MIME[path.extname(file)] || 'application/octet-stream';
  res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8` });
  res.end(fs.readFileSync(file));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const cookies = parseCookies(req.headers.cookie);

  try {
    if (req.method === 'GET' && REDIRECTS[url.pathname]) {
      res.writeHead(302, { Location: REDIRECTS[url.pathname] + url.search });
      return res.end();
    }

    if (req.method === 'GET' && url.pathname === '/api/books') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify(readBooks()));
    }

    if (req.method === 'POST' && url.pathname === '/add') {
      const raw = await readBody(req);
      const data = Object.fromEntries(new URLSearchParams(raw));
      const year = parseInt(data.year, 10);
      const pages = parseInt(data.pages, 10);
      const price = parseFloat(data.price);
      if (!data.title || !data.author || !data.genre || Number.isNaN(year) || Number.isNaN(pages) || Number.isNaN(price)) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Missing data. Go back and fill in every field.');
      }
      const books = readBooks();
      const book = {
        id: books.reduce((m, b) => Math.max(m, b.id), 0) + 1,
        title: data.title.trim(), author: data.author.trim(), genre: data.genre.trim(), year, pages, price,
      };
      books.push(book);
      writeBooks(books);

      // Cookies: the student's name (kept a week) and a short note for saved.html (kept a minute).
      const cookiesToSet = [setCookie('last_saved', JSON.stringify({ id: book.id, title: book.title, payload: raw }), 60)];
      const name = (data.student || '').trim();
      if (name) cookiesToSet.push(setCookie('student', name));
      // 303 = "now go GET this other page"
      res.writeHead(303, { Location: '/saved.html', 'Set-Cookie': cookiesToSet });
      return res.end();
    }

    // static files from /public
    if (req.method === 'GET') {
      const file = path.join(PUBLIC_DIR, decodeURIComponent(url.pathname));
      if (file.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        return sendFile(res, 200, file);
      }
    }
    sendFile(res, 404, path.join(PUBLIC_DIR, '404.html'));
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Server error');
  }
});

server.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
