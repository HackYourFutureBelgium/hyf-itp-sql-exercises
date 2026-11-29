// The webshop server. Run with `npm run shop` -> http://localhost:3001
// It is a second, separate server: it serves the files in /shop (plus style.css and
// site.js from /public) and the list of books from the SAME data/books.json
// that the lesson site (port 3000) writes to when you add a book.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.SHOP_PORT || 3001;
const DATA_FILE = path.join(__dirname, 'data', 'books.json');
const SEED_FILE = path.join(__dirname, 'data', 'books.seed.json');
const DIRS = [path.join(__dirname, 'shop'), path.join(__dirname, 'public')]; // first match wins

if (!fs.existsSync(DATA_FILE)) fs.copyFileSync(SEED_FILE, DATA_FILE);

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(302, { Location: '/index.html' });
      return res.end();
    }
    if (req.method === 'GET' && url.pathname === '/api/books') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(fs.readFileSync(DATA_FILE));
    }
    if (req.method === 'GET') {
      for (const dir of DIRS) {
        const file = path.join(dir, decodeURIComponent(url.pathname));
        if (file.startsWith(dir + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) {
          res.writeHead(200, { 'Content-Type': `${MIME[path.extname(file)] || 'application/octet-stream'}; charset=utf-8` });
          return res.end(fs.readFileSync(file));
        }
      }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Server error');
  }
});

server.listen(PORT, () => console.log(`Webshop: http://localhost:${PORT}`));
