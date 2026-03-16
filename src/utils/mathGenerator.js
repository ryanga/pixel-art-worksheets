// Given a target number (1-10), generate a math problem that equals that number
// Returns { display: string, answer: number }

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Number lookup: just show the number
function numberLookup(n) {
  return { display: String(n), answer: n };
}

// Even/Odd: show any small number that is even or odd matching the parity of n
// The color key tells kids: "Odd numbers = [color], Even numbers = [color]"
function evenOdd(n) {
  const isOdd = n % 2 !== 0;
  if (isOdd) {
    const odds = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
    return { display: String(odds[rand(0, odds.length - 1)]), answer: n };
  } else {
    const evens = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
    return { display: String(evens[rand(0, evens.length - 1)]), answer: n };
  }
}

// Addition: a + b = n
function addition(n) {
  const a = rand(0, n);
  const b = n - a;
  return { display: `${a}+${b}`, answer: n };
}

// Subtraction: a - b = n
function subtraction(n) {
  const b = rand(0, 10);
  const a = n + b;
  return { display: `${a}-${b}`, answer: n };
}

// Multiplication: find factor pairs of n, pick one
function multiplication(n) {
  const pairs = [];
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) pairs.push([i, n / i]);
  }
  if (pairs.length === 0) return addition(n);
  const [a, b] = pairs[rand(0, pairs.length - 1)];
  return { display: `${a}×${b}`, answer: n };
}

// Division: a ÷ b = n
function division(n) {
  const b = rand(1, 5);
  const a = n * b;
  return { display: `${a}÷${b}`, answer: n };
}

export const MATH_TYPES = [
  { id: 'number',         name: 'Number Lookup',   description: 'Find the color for each number',     emoji: '🔢' },
  { id: 'evenodd',        name: 'Even & Odd',       description: 'Even numbers = one color, Odd = another', emoji: '2️⃣' },
  { id: 'addition',       name: 'Addition',         description: 'Solve addition problems (a + b)',    emoji: '➕' },
  { id: 'subtraction',    name: 'Subtraction',      description: 'Solve subtraction problems (a − b)', emoji: '➖' },
  { id: 'multiplication', name: 'Multiplication',   description: 'Solve multiplication (a × b)',       emoji: '✖️' },
  { id: 'division',       name: 'Division',         description: 'Solve division problems (a ÷ b)',    emoji: '➗' },
];

export function generateProblem(colorIndex, mathType) {
  switch (mathType) {
    case 'number':         return numberLookup(colorIndex);
    case 'evenodd':        return evenOdd(colorIndex);
    case 'addition':       return addition(colorIndex);
    case 'subtraction':    return subtraction(colorIndex);
    case 'multiplication': return multiplication(colorIndex);
    case 'division':       return division(colorIndex);
    default:               return numberLookup(colorIndex);
  }
}

// Generate the full worksheet: 20x20 array of { colorIndex, display, answer }
export function generateWorksheet(imageGrid, mathType) {
  return imageGrid.map((row) =>
    row.map((colorIndex) => ({
      colorIndex,
      ...generateProblem(colorIndex, mathType),
    }))
  );
}
