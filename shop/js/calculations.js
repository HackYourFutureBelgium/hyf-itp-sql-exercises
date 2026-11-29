// ============================================================
//  YOUR FILE: the price calculations of the webshop.
//  Only variables, functions and the operators + - * /
//
//  Change a number, save, reload the webshop and watch the prices change.
//  You can also test a function in the browser: press F12, open "Console", type
//      applyDiscount(100, 10)
//  and press Enter.
// ============================================================


// ---------- VARIABLES: the percentages of the shop ----------
const welcomeOffer = 10;
const studentDiscount = 15;
const summerSale = 5;
const blackFriday = 25;
const vatPercent = 21;


// ---------- FUNCTIONS ----------

function percentageOf(amount, percent) {
  return amount * percent / 100;
}

function lineTotal(price, quantity) {
  return price * quantity;
}

function applyDiscount(price, percent) {
  return price - percentageOf(price, percent);
}

function addPercentage(price, percent) {
  return price + percentageOf(price, percent);
}

function addVat(price) {
  return addPercentage(price, vatPercent);
}

function calculateTotal(subtotal, discount1, discount2) {
  const afterFirst = applyDiscount(subtotal, discount1);
  const afterSecond = applyDiscount(afterFirst, discount2);
  const withVat = addVat(afterSecond);
  return withVat;
}


// ---------- TRY IT YOURSELF ----------
// 1. Change blackFriday to 50. What happens at the checkout?
// 2. Add your own variable (for example: const newYear = 30;) and a function that uses it.
// 3. Write a function that gives the price of a book for 3 copies, with the 3rd copy free.
