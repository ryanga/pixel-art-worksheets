// Creates a fresh 20x20 all-white (index 10) grid
export function blankGrid() {
  return Array(20)
    .fill(null)
    .map(() => Array(20).fill(10));
}
