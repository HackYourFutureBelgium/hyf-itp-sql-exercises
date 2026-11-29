// ============================================================
//  PLUMBING - you do NOT need to read this file yet.
//  Draws the list of books and the "Add to cart" buttons.
//  It uses things you will learn later (the DOM, localStorage, if, loops).
//  The calculations you work on are in ../calculations.js
// ============================================================

// Dynamic part of index.html (the shop window): show the books with an "Add to cart" button.
async function start() {
  const books = await loadBooks();

  document.getElementById('books').innerHTML = `<table>
    <thead><tr><th>title</th><th>author</th><th>genre</th><th>price</th><th></th></tr></thead>
    <tbody>${books.map((book) => `<tr>
      <td>${esc(book.title)}</td><td>${esc(book.author)}</td><td>${esc(book.genre)}</td>
      <td>${formatPrice(getPrice(book))}</td>
      <td><button data-id="${book.id}">Add to cart</button></td></tr>`).join('')}
    </tbody></table>`;

  document.getElementById('books').addEventListener('click', (e) => {
    if (e.target.dataset.id === undefined) return;
    const book = books.find((b) => b.id === Number(e.target.dataset.id));
    addToCart(book.id);
    document.getElementById('message').innerHTML = `<strong>${esc(book.title)}</strong> was added to your cart.`;
  });
}
start().catch((e) => { document.getElementById('books').textContent = 'Could not load books: ' + e.message; });
