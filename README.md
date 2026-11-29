# SQL and Web Basics Practice

A small website you run on your own computer. You will practice SQL, and see how information moves between web pages.

## 1. Before you start (only once)

Install **Node.js** from https://nodejs.org (choose the "LTS" button and click Next until it is done).

To check it worked, open a terminal and type:

```
node --version
```

If you see a number (like `v22.1.0`), you are ready.

## 2. Start the website

1. Open a terminal **in this project folder**.
   (In VS Code: menu **Terminal → New Terminal**.)
2. Type this and press Enter:

```
npm start
```

3. You will see: `Open http://localhost:3000`
4. Open your browser and go to **http://localhost:3000**

Leave the terminal open while you work. To stop the website, click the terminal and press **Ctrl + C**.

## 3. What is on the website

Use the menu at the top of every page.

| Page | What you do there |
|---|---|
| **SQL practice** | Write SQL to search a table of books. There are 6 exercises. Click "Check answer" to see if you are right. |
| **Books (querystring)** | Click a genre and look at the address bar. The text after `?` changes what the page shows. |
| **Add a book (form)** | Fill in the form to add your own book. After saving, go to **SQL practice** and find your book with `SELECT * FROM books`. |
| **Home** | Shows what the website remembers about you (your cookies). |

### The table you search with SQL

The table is called `books`. It has these columns:

`id`, `title`, `author`, `genre`, `year`, `pages`

Example to try:

```sql
SELECT * FROM books WHERE genre = 'Fantasy';
```

Press the **Run** button (or Ctrl + Enter) to see the result.

## 4. Good to know

- **Your own copy:** the books you add are saved only on your computer.
- **Mistakes are safe:** if you run something like `DROP TABLE books` on the SQL page, just reload the page and everything is back.
- **Internet needed:** the SQL page downloads a small tool (sql.js) from the internet, so you must be online.
- **Start over:** to remove the books you added and go back to the original list, stop the website (Ctrl + C), then run:

```
npm run reset
```

and start the website again with `npm start`.

## 5. Something not working?

| Problem | Try this |
|---|---|
| `npm` or `node` is "not recognized" | Close and reopen the terminal. If it still fails, install Node.js again. |
| `Port 3000 is already in use` | The website is already running in another terminal. Close that one first. |
| SQL page says "Could not start" | Check your internet connection and reload the page. |
| Page does not load at all | Check that the terminal is still open and shows `Open http://localhost:3000`. |

---

### For the teacher

- `data/books.seed.json` is the original dataset. Edit it to change the starting books.
- `data/books.json` is each student's personal copy. It is created on first run and ignored by git.
- Exercises are in `public/js/practice.js` (a text and a solution query each; answers are checked by comparing result rows, not SQL text).
- Every page is a static HTML file in `public/` (`index.html`, `books.html`, `add.html`, `saved.html`, `sql.html`, `404.html`). Students can open each one in the editor or with View Source (Ctrl+U) and see exactly what the browser gets.
- The dynamic parts are small, readable scripts: `js/site.js` (cookie helpers + greeting) and one JS file per page (`js/index.js`, `js/books.js`, `js/add.js`, `js/saved.js`, plus `js/practice.js` for `sql.html`). Each page has an "About this page" box saying what is static and what is filled in by script.
- `server.js` only serves files, returns the books as JSON (`/api/books`), and handles the form `POST /add` (it saves the book, sets cookies and redirects to `saved.html`). No npm packages are used.
