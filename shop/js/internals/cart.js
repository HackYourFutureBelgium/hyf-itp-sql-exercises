// ============================================================
//  PLUMBING - you do NOT need to read this file yet.
//  Remembers the cart in the browser and loads the books.
//  It uses things you will learn later (the DOM, localStorage, if, loops).
//  The calculations you work on are in ../calculations.js
// ============================================================

const CART_KEY = 'cart';           // the cart is saved as { bookId: quantity }
const DISCOUNT_KEY = 'discounts';  // the chosen discounts are saved as [discountId, discountId]

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}

function getCart() {
  return readStorage(CART_KEY, {});
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  showCartCount();
}

function addToCart(bookId) {
  const cart = getCart();
  cart[bookId] = (cart[bookId] || 0) + 1;
  saveCart(cart);
}

// Remove ONE copy of a book (and the book itself when none are left)
function removeFromCart(bookId) {
  const cart = getCart();
  if (!cart[bookId]) return;
  cart[bookId] = cart[bookId] - 1;
  if (cart[bookId] <= 0) delete cart[bookId];
  saveCart(cart);
}

function clearCart() {
  saveCart({});
  saveSelectedDiscountIds([]);
}

// How many books are in the cart?
function cartCount() {
  return Object.values(getCart()).reduce((sum, quantity) => sum + quantity, 0);
}

function showCartCount() {
  const el = document.getElementById('cart-count');
  if (el) el.textContent = cartCount();
}

// ----- prices and discounts -----
const DEFAULT_PRICE = 10;           // books without a price cost this
const DISCOUNTS_TO_CHOOSE = 2;

// The discounts the customer can choose from. The percentages are YOUR variables
// from calculations.js
const DISCOUNTS = [
  { id: 'welcome', name: 'Welcome offer',    percent: welcomeOffer },
  { id: 'student', name: 'Student discount', percent: studentDiscount },
  { id: 'summer',  name: 'Summer sale',      percent: summerSale },
  { id: 'black',   name: 'Black Friday',     percent: blackFriday },
];

function getPrice(book) {
  return book.price ?? DEFAULT_PRICE;
}

// Add up the line totals of the cart. It calls YOUR function lineTotal.
function calculateSubtotal(items) {
  let total = 0;
  for (const item of items) {
    total = total + lineTotal(getPrice(item.book), item.quantity);
  }
  return total;
}

// 12.5 -> "€ 12.50"
function formatPrice(amount) {
  return '€ ' + (Math.round(amount * 100) / 100).toFixed(2);
}

function describeDiscount(discount) {
  return '-' + discount.percent + '%';
}

// ----- chosen discounts -----
function getSelectedDiscountIds() {
  return readStorage(DISCOUNT_KEY, []);
}

function saveSelectedDiscountIds(ids) {
  localStorage.setItem(DISCOUNT_KEY, JSON.stringify(ids));
}

// The chosen discounts, in the order the customer ticked them
function getSelectedDiscounts() {
  return getSelectedDiscountIds()
    .map((id) => DISCOUNTS.find((d) => d.id === id))
    .filter(Boolean);
}

// ----- books -----
// Ask the shop server for the books (the same ones you added on the lesson site)
async function loadBooks() {
  const response = await fetch('/api/books', { cache: 'no-store' });
  return response.json();
}

// Combine the cart with the book data: [{ book, quantity }, ...]
function getCartItems(books) {
  const cart = getCart();
  return books
    .filter((book) => cart[book.id])
    .map((book) => ({ book, quantity: cart[book.id] }));
}

showCartCount();
