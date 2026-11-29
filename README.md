# SQL and Web Basics Practice

Two small websites that run on your own computer:

| Site | Address | What you do |
|---|---|---|
| **Lesson site** | http://localhost:3000 | Practice SQL and see how web pages talk to each other |
| **Webshop** | http://localhost:3001 | Buy books and calculate prices with your own JavaScript |

## 1. Install (only once)

Install **Node.js** from https://nodejs.org (click the **LTS** button, then Next, Next, Next...).

Check that it worked. Open a terminal and type:

```
node --version
```

If you see a number like `v22.1.0`, you are ready.

## 2. Start the websites

Open a terminal **in this project folder**. (In VS Code: menu **Terminal → New Terminal**.)

**Lesson site**

```
npm start
```

You will see `Open http://localhost:3000`. Open that address in your browser.

**Webshop** (a second site, so you need a second terminal)

1. Keep the first terminal open.
2. Open a **new** terminal (in VS Code: click the **+** next to the terminal).
3. Type:

```
npm run shop
```

You will see `Webshop: http://localhost:3001`. Open that address in your browser.

> Only want one of them? That is fine. Start just the one you need.
> But the webshop sells the books of the lesson site, so books you add there also appear in the shop.

**To stop a site:** click its terminal and press **Ctrl + C**.

## 3. Lesson site (port 3000)

Use the menu at the top of every page.

| Page | What you do there |
|---|---|
| **SQL practice** | Write SQL to search a table of books. Click "Check answer" to see if you are right. |
| **Books (querystring)** | Click a genre and look at the address bar. The text after `?` changes the page. |
| **Add a book (form)** | Add your own book (with a price). Then find it in **SQL practice**. |
| **Home** | Shows what the website remembers about you (your cookies). |

The SQL table is called `books`, with the columns `id`, `title`, `author`, `genre`, `year`, `pages`. Try:

```sql
SELECT * FROM books WHERE genre = 'Fantasy';
```

Press **Run** (or Ctrl + Enter).

## 4. Webshop (port 3001)

1. **Webshop** page: add books to your cart.
2. **Recommendations** page: 2 random books, chosen by your code. Click the button to get 2 other books.
3. **Cart** page: choose exactly **2 discounts**.
4. **Checkout** page: see the price calculated step by step.

**Your files are in `shop/js/`:**

- `calculations.js`: the prices and discounts
- `recommendations.js`: choosing 2 random books

- Change a percentage, save the file, reload the shop, and look at the checkout.
- Press **F12**, open **Console**, and type `applyDiscount(100, 10)`.
- Or test in the terminal: type `node`, then `.load shop/js/calculations.js`, then `applyDiscount(100, 10)`. Type `.exit` to stop.
- Run `randomIndex(15)` a few times. You get a different number each time!

You do not need to read the files in `shop/js/internals/`. You will learn those later.

## 5. Good to know

- The books you add are saved only on **your** computer.
- Mistakes are safe: if you run `DROP TABLE books` on the SQL page, reload the page and the books are back.
- The SQL page needs internet (it downloads a small tool called sql.js).
- **Start over** (removes the books you added): stop the sites with Ctrl + C, then run `npm run reset`, and start the sites again.

## 6. Something not working?

| Problem | Try this |
|---|---|
| `npm` or `node` is "not recognized" | Close and reopen the terminal. Still failing? Install Node.js again. |
| `Port 3000` (or `3001`) `is already in use` | That site is already running in another terminal. Close that terminal first. |
| SQL page says "Could not start" | Check your internet and reload the page. |
| Page does not load | Check that the terminal is still open and shows the address. |
| Webshop menu link to the lesson site does not work | Start the lesson site too (`npm start`). |

---

### For the teacher

- `data/books.seed.json` is the original dataset (now with prices). `data/books.json` is each student's own copy, created on first run and ignored by git. Books without a `price` cost `DEFAULT_PRICE` (in `shop/js/internals/cart.js`).
- **Lesson site** (`server.js`, `public/`): every page is a static HTML file; students can use View Source (Ctrl+U). Small scripts in `public/js/` fill in the dynamic parts, one per page, and each page has an "About this page" box. SQL exercises are in `public/js/practice.js` (answers are checked by comparing result rows). The server only serves files, `/api/books`, and `POST /add`.
- **Webshop** (`shop-server.js`, `shop/`): reads the same `data/books.json`. `shop/js/calculations.js` (prices, percentages) and `shop/js/recommendations.js` (random: `Math.random`, `Math.floor`, `%`) are the only student-facing files: variables and functions, with no conditionals, loops, DOM or localStorage. Everything in `shop/js/internals/` is plumbing (cart in localStorage, one JS file per page) and may use all of those.
- No npm packages are used. Ports can be changed with the `PORT` and `SHOP_PORT` environment variables, but the menu links assume 3000 and 3001.
