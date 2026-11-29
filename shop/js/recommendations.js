// ============================================================
//  YOUR FILE: choose 2 random books to recommend.
//  Only variables, functions and the operators + - * / %
//
//  The recommendation page asks you for TWO numbers: the position of the
//  first book and the position of the second book in the list of books.
//  A list starts at position 0. With 15 books the positions are 0, 1, 2 ... 14.
//
//  Test it in the terminal:   node
//      .load shop/js/recommendations.js
//      randomIndex(15)
//  or in the browser: press F12, open "Console", type  randomIndex(15)
// ============================================================


// Math.random() gives a number from 0 up to (but never including) 1.
//   Math.random()            ->  0.7312...
// Multiply it to get a bigger range:
//   Math.random() * 15       ->  10.968...   (between 0 and 15)
// Math.floor() cuts off the decimals:
//   Math.floor(10.968)       ->  10
//
// So this gives a whole number from 0 up to total - 1.
//   randomIndex(15)  ->  for example 10
function randomIndex(total) {
  return Math.floor(Math.random() * total);
}

// The position of the FIRST recommended book.
// REUSES randomIndex.
function firstPick(total) {
  return randomIndex(total);
}

// The position of the SECOND recommended book. It must be a DIFFERENT book.
//
// The trick (no "if" needed):
//   1. Take a random step of at least 1 (and at most total - 1).
//   2. Walk that many places forward from the first book.
//   3. If you walk past the end of the list, % brings you back to the start.
//      (% gives the remainder of a division: 16 % 15 is 1.)
// Because the step is never 0 and never a whole lap, you never land on the first book.
function secondPick(total, first) {
  const step = 1 + randomIndex(total - 1);
  return (first + step) % total;
}


// ---------- TRY IT YOURSELF ----------
// 1. Run randomIndex(6) ten times. Which numbers do you get? Do you ever get 6?
// 2. Write a function rollDice() that gives a number from 1 to 6. (Hint: reuse randomIndex.)
// 3. Write a function coinFlip() that gives 0 or 1.
// 4. Change the page so it recommends the book at position 0 AND a random one. Which function do you change?
