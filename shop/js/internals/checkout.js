// ============================================================
//  PLUMBING - you do NOT need to read this file yet.
//  Draws the checkout page. Look for the functions it calls from
//  ../calculations.js: applyDiscount, addVat, calculateTotal, percentageOf
// ============================================================

async function start() {
  const books = await loadBooks();
  const items = getCartItems(books);
  const chosen = getSelectedDiscounts();
  const el = document.getElementById('checkout');

  if (!items.length || chosen.length !== DISCOUNTS_TO_CHOOSE) {
    el.innerHTML = `<p><em>Nothing to pay yet.</em> Fill your cart and choose
      ${DISCOUNTS_TO_CHOOSE} discounts on the <a href="/cart.html">cart page</a>.</p>`;
    return;
  }

  const [first, second] = chosen;

  // Every step uses a function from calculations.js
  const subtotal = calculateSubtotal(items);
  const afterFirst = applyDiscount(subtotal, first.percent);
  const afterSecond = applyDiscount(afterFirst, second.percent);
  const withVat = addVat(afterSecond);
  const total = calculateTotal(subtotal, first.percent, second.percent);

  el.innerHTML = `<table>
    <thead><tr><th>step</th><th>calculation</th><th>price</th></tr></thead>
    <tbody>
      <tr><td>Subtotal (${cartCount()} book(s))</td><td>all lines added up</td><td>${formatPrice(subtotal)}</td></tr>
      <tr><td>${esc(first.name)}</td><td>${formatPrice(subtotal)} - ${first.percent}% (${formatPrice(percentageOf(subtotal, first.percent))})</td><td>${formatPrice(afterFirst)}</td></tr>
      <tr><td>${esc(second.name)}</td><td>${formatPrice(afterFirst)} - ${second.percent}% (${formatPrice(percentageOf(afterFirst, second.percent))})</td><td>${formatPrice(afterSecond)}</td></tr>
      <tr><td>VAT</td><td>${formatPrice(afterSecond)} + ${vatPercent}% (${formatPrice(percentageOf(afterSecond, vatPercent))})</td><td>${formatPrice(withVat)}</td></tr>
    </tbody></table>
    <h2>To pay: ${formatPrice(total)}</h2>
    <p>This final price comes from your function <code>calculateTotal(${formatPrice(subtotal).replace('€ ', '')}, ${first.percent}, ${second.percent})</code>.</p>
    <button id="order">Place order (pretend)</button>`;

  document.getElementById('order').addEventListener('click', () => {
    clearCart();
    el.innerHTML = '<h2>Thank you for your order!</h2><p>(No real payment was made. Your cart is empty again.)</p>';
  });
}
start().catch((e) => { document.getElementById('checkout').textContent = 'Could not load books: ' + e.message; });
