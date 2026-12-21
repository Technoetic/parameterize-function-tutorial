// These are the actual functions shown in the lesson. Keep their bodies
// readable because the snippet and the tests use the same source.
export function single() {
  return 30 * 1;
}

export function double() {
  return 30 * 2;
}

export function triple() {
  return 30 * 3;
}

export function espresso(shots) {
  return 30 * shots;
}

export const originals = Object.freeze([single, double, triple]);
export const orders = Object.freeze([1, 2, 3]);

export function compareOrders(wrongCall = false, supplied = orders) {
  return orders.map((shots, index) => {
    // An untouched order has no selected caller yet. Show its reference mapping.
    const argument = wrongCall && shots === 2 ? 3 : (supplied[index] || shots);
    const before = originals[index]();
    const after = espresso(argument);
    return { shots, argument, before, after, ok: before === after };
  });
}

export const beforeCode = originals.join('\n\n');
export const functionCode = espresso.toString();
export const calls = orders.map(n => `espresso(${n}); // ${espresso(n)} mL`).join('\n');
export const afterCode = functionCode + '\n\n' + calls;

// The complete, copyable example can also run in a standalone JS file.
export const compareCode = `const oldResults = [single(), double(), triple()];
const newResults = [espresso(1), espresso(2), espresso(3)];
oldResults.forEach((oldValue, i) => {
  console.assert(oldValue === newResults[i], (i + 1) + " shot(s)");
});
console.log(newResults); // [30, 60, 90]`;
export const checkCode = `${beforeCode}\n\n${functionCode}\n\n${compareCode}`;
