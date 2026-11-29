// ============================================================
//  PLUMBING - you do NOT need to read this file yet.
//  Draws the recommendation page. It calls YOUR functions from
//  ../recommendations.js: firstPick and secondPick
// ============================================================

let books = [];

function showRecommendations() {
  const total = books.length;

  // Your functions choose the positions in the list of books
  const first = firstPick(total);
  const second = secondPick(total, first);

  const chosen = [books[first], books[second]];
  const positions = [first, second];

  document.getElementById('positions').textContent =
    `${total} books in the shop. firstPick(${total}) gave ${first}, secondPick(${total}, ${first}) gave ${second}.`;

  document.getElementById('recommended').innerHTML = chosen.map((book, i) => `
    <div class="exercise">
      <strong>${esc(book.title)}</strong> by ${esc(book.author)}<br>
      ${esc(book.genre)}, ${book.year} &ndash; ${formatPrice(getPrice(book))}
      <small>(position ${positions[i]})</small><br>
      <button data-id="${book.id}">Add to cart</button>
    </div>`).join('');
}

document.getElementById('recommended').addEventListener('click', (e) => {
  if (e.target.dataset.id === undefined) return;
  const book = books.find((b) => b.id === Number(e.target.dataset.id));
  addToCart(book.id);
  document.getElementById('message').innerHTML = `<strong>${esc(book.title)}</strong> was added to your cart.`;
});

document.getElementById('again').addEventListener('click', showRecommendations);

loadBooks().then((data) => { books = data; showRecommendations(); })
  .catch((e) => { document.getElementById('recommended').textContent = 'Could not load books: ' + e.message; });
