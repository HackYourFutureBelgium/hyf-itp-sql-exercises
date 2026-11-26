// Each exercise has a "solution" query. We run it, run the student's query,
// and compare the RESULTS (not the SQL text).
const EXERCISES = [
  { text: 'Show all the books written in the Fantasy genre.',
    solution: "SELECT * FROM books WHERE genre = 'Fantasy'" },
  { text: 'Show only the title and author of books published after the year 2000.',
    solution: 'SELECT title, author FROM books WHERE year > 2000' },
  { text: 'Show the titles of books with more than 400 pages, longest first.',
    solution: 'SELECT title FROM books WHERE pages > 400 ORDER BY pages DESC' },
  { text: 'Show all Sci-Fi books published before 1980.',
    solution: "SELECT * FROM books WHERE genre = 'Sci-Fi' AND year < 1980" },
  { text: 'Show the title of every book whose title contains the word "the" (any case). Hint: LIKE.',
    solution: "SELECT title FROM books WHERE title LIKE '%the%'" },
  { text: 'How many books are there in each genre? Show genre and the count.',
    solution: 'SELECT genre, COUNT(*) FROM books GROUP BY genre' },
];

const $ = (id) => document.getElementById(id);
let db;

function runQuery(sql) {            // returns {columns, values} or throws
  const res = db.exec(sql);
  return res.length ? res[res.length - 1] : { columns: [], values: [] };
}

function renderTable(r) {
  if (!r.columns.length) return '<p><em>Query ran, no rows to show.</em></p>';
  const esc = (v) => String(v ?? 'NULL').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return `<table><thead><tr>${r.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>` +
    r.values.map((row) => `<tr>${row.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('') +
    `</tbody></table><p>${r.values.length} row(s)</p>`;
}

// Same rows? Order only matters if the solution uses ORDER BY.
function sameResult(a, b, ordered) {
  if (a.columns.length !== b.columns.length || a.values.length !== b.values.length) return false;
  const norm = (rows) => rows.map((r) => JSON.stringify(r));
  const x = norm(a.values), y = norm(b.values);
  if (!ordered) { x.sort(); y.sort(); }
  return x.every((v, i) => v === y[i]);
}

function checkExercise(i) {
  const ex = EXERCISES[i];
  const box = $('ex' + i);
  const out = box.querySelector('.feedback');
  try {
    const mine = runQuery(box.querySelector('textarea').value);
    const expected = runQuery(ex.solution);
    const ok = sameResult(mine, expected, /order by/i.test(ex.solution));
    out.innerHTML = ok ? '<span class="ok">&#10003; Correct!</span>'
      : `<span class="bad">&#10007; Not yet.</span> Expected ${expected.values.length} row(s) with ${expected.columns.length} column(s); you got ${mine.values.length} row(s) with ${mine.columns.length} column(s).`;
    box.classList.toggle('done', ok);
    $('result').innerHTML = renderTable(mine);
  } catch (e) {
    out.innerHTML = `<span class="bad">SQL error:</span> ${e.message}`;
  }
}

function buildExercises() {
  $('exercises').innerHTML = EXERCISES.map((ex, i) => `
    <div class="exercise" id="ex${i}">
      <strong>${i + 1}.</strong> ${ex.text}
      <textarea spellcheck="false" placeholder="Write your SQL here"></textarea>
      <button data-i="${i}">Check answer</button> <span class="feedback"></span>
    </div>`).join('');
  $('exercises').addEventListener('click', (e) => {
    if (e.target.dataset.i !== undefined) checkExercise(+e.target.dataset.i);
  });
}

function runFree() {
  try {
    $('result').innerHTML = renderTable(runQuery($('sql').value));
    $('status').textContent = '';
  } catch (e) {
    $('result').innerHTML = '';
    $('status').innerHTML = `<span class="bad">SQL error:</span> ${e.message}`;
  }
}

async function start() {
  const SQL = await initSqlJs({ locateFile: (f) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${f}` });
  db = new SQL.Database();
  db.run('CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, author TEXT, genre TEXT, year INTEGER, pages INTEGER)');
  const books = await (await fetch('/api/books', { cache: 'no-store' })).json();
  const insert = db.prepare('INSERT INTO books VALUES (?, ?, ?, ?, ?, ?)');
  books.forEach((b) => insert.run([b.id, b.title, b.author, b.genre, b.year, b.pages]));
  insert.free();

  buildExercises();
  $('run').addEventListener('click', runFree);
  $('sql').addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === 'Enter') runFree(); });
  runFree();
}
start().catch((e) => { $('status').textContent = 'Could not start: ' + e.message; });
