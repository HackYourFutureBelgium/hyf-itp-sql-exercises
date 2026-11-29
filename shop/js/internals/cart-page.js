// ============================================================
//  PLUMBING - you do NOT need to read this file yet.
//  Draws the cart page and the discount checkboxes.
//  It uses things you will learn later (the DOM, localStorage, if, loops).
//  The calculations you work on are in ../calculations.js
// ============================================================

// Dynamic part of cart.html: show the cart and let the customer choose 2 discounts.
let books = [];

function drawCart() {
  const items = getCartItems(books);
  const el = document.getElementById('cart');

  if (!items.length) {
    el.innerHTML = '<p><em>Your cart is empty.</em> <a href="/index.html">Go and pick some books.</a></p>';
    document.getElementById('discount-section').hidden = true;
    return;
  }
  document.getElementById('discount-section').hidden = false;

  el.innerHTML = `<table>
    <thead><tr><th>title</th><th>price</th><th>quantity</th><th>total</th><th></th></tr></thead>
    <tbody>${items.map(({ book, quantity }) => `<tr>
      <td>${esc(book.title)}</td><td>${formatPrice(getPrice(book))}</td><td>${quantity}</td>
      <td>${formatPrice(lineTotal(getPrice(book), quantity))}</td>
      <td><button data-remove="${book.id}">Remove one</button></td></tr>`).join('')}
    </tbody></table>
    <p><strong>Subtotal: ${formatPrice(calculateSubtotal(items))}</strong></p>`;
}

function drawDiscounts() {
  const chosen = getSelectedDiscountIds();
  const full = chosen.length >= DISCOUNTS_TO_CHOOSE;

  document.getElementById('discounts').innerHTML = DISCOUNTS.map((d) => {
    const checked = chosen.includes(d.id);
    return `<label class="check"><input type="checkbox" data-discount="${d.id}"
      ${checked ? 'checked' : ''} ${full && !checked ? 'disabled' : ''}>
      ${esc(d.name)} (${describeDiscount(d)})</label>`;
  }).join('');

  document.getElementById('discount-status').textContent =
    `${chosen.length} of ${DISCOUNTS_TO_CHOOSE} discounts chosen.`;
  document.getElementById('to-checkout').hidden = !full;
}

document.getElementById('cart').addEventListener('click', (e) => {
  if (e.target.dataset.remove === undefined) return;
  removeFromCart(Number(e.target.dataset.remove));
  drawCart();
});

document.getElementById('discounts').addEventListener('change', (e) => {
  const id = e.target.dataset.discount;
  let chosen = getSelectedDiscountIds();
  chosen = e.target.checked ? [...chosen, id] : chosen.filter((x) => x !== id);
  saveSelectedDiscountIds(chosen);
  drawDiscounts();
});

loadBooks().then((data) => { books = data; drawCart(); drawDiscounts(); })
  .catch((e) => { document.getElementById('cart').textContent = 'Could not load books: ' + e.message; });
