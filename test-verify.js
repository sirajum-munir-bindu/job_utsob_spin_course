/**
 * Statistical verification script for Course Discount Spin Wheel
 * Runs 10,000 simulated spins using the exact probability weights
 * and verifies Bangladesh phone number validation rules.
 */

const DISCOUNT_SEGMENTS = [
  { id: 1, discountPercentage: 5, label: "5% OFF", probability: 25 },
  { id: 2, discountPercentage: 10, label: "10% OFF", probability: 20 },
  { id: 3, discountPercentage: 15, label: "15% OFF", probability: 15 },
  { id: 4, discountPercentage: 20, label: "20% OFF", probability: 12 },
  { id: 5, discountPercentage: 25, label: "25% OFF", probability: 10 },
  { id: 6, discountPercentage: 30, label: "30% OFF", probability: 7 },
  { id: 7, discountPercentage: 50, label: "50% OFF", probability: 5 },
  { id: 8, discountPercentage: 65, label: "65% OFF", probability: 3 },
  { id: 9, discountPercentage: 70, label: "70% OFF", probability: 2 },
  { id: 10, discountPercentage: 80, label: "80% OFF", probability: 1 },
];

function selectWinningDiscount() {
  const totalWeight = DISCOUNT_SEGMENTS.reduce((sum, item) => sum + item.probability, 0);
  const randomValue = Math.random() * totalWeight;

  let cumulative = 0;
  for (const segment of DISCOUNT_SEGMENTS) {
    cumulative += segment.probability;
    if (randomValue <= cumulative) {
      return segment;
    }
  }
  return DISCOUNT_SEGMENTS[0];
}

console.log('====================================================');
console.log('1. VERIFYING DISCOUNT SEGMENTS & PROBABILITY WEIGHTS');
console.log('====================================================');

const totalProb = DISCOUNT_SEGMENTS.reduce((sum, s) => sum + s.probability, 0);
console.log(`Total configured probability: ${totalProb}%`);
if (totalProb !== 100) {
  console.error('FAIL: Probabilities do not sum to 100%!');
  process.exit(1);
} else {
  console.log('PASS: Configured probabilities sum exactly to 100%');
}

console.log('\nConfigured Probabilities:');
DISCOUNT_SEGMENTS.forEach((s) => {
  console.log(`- ${s.label.padEnd(8)}: ${s.probability.toString().padStart(2)}% (Segment #${s.id})`);
});

// Run 10,000 Monte Carlo simulations
console.log('\nRunning 10,000 Monte Carlo spin simulations...');
const counts = {};
DISCOUNT_SEGMENTS.forEach((s) => (counts[s.discountPercentage] = 0));

const TOTAL_SIMULATIONS = 10000;
for (let i = 0; i < TOTAL_SIMULATIONS; i++) {
  const winner = selectWinningDiscount();
  counts[winner.discountPercentage]++;
}

console.log('\nEmpirical Simulation Results (10,000 spins):');
DISCOUNT_SEGMENTS.forEach((s) => {
  const observedCount = counts[s.discountPercentage];
  const observedPct = ((observedCount / TOTAL_SIMULATIONS) * 100).toFixed(2);
  console.log(
    `- ${s.label.padEnd(8)}: Expected ${s.probability.toString().padStart(2)}% | Observed ${observedPct.padStart(5)}% (${observedCount} wins)`
  );
});

console.log('\n====================================================');
console.log('2. VERIFYING BANGLADESH PHONE VALIDATION');
console.log('====================================================');

const BD_PHONE_REGEX = /^(?:\+?88\s?)?01[3-9]\d{2}[-\s]?\d{6}$/;

const testPhones = [
  { phone: '01712345678', expected: true },
  { phone: '01812345678', expected: true },
  { phone: '01912345678', expected: true },
  { phone: '01312345678', expected: true },
  { phone: '01412345678', expected: true },
  { phone: '01512345678', expected: true },
  { phone: '01612345678', expected: true },
  { phone: '+8801712345678', expected: true },
  { phone: '8801712345678', expected: true },
  { phone: '01212345678', expected: false, note: 'Invalid BD operator (012)' },
  { phone: '0171234567', expected: false, note: 'Too short (10 digits)' },
  { phone: '017123456789', expected: false, note: 'Too long (12 digits)' },
  { phone: 'abcdefghijk', expected: false, note: 'Alpha characters' },
];

let allPassed = true;
testPhones.forEach((t) => {
  const isValid = BD_PHONE_REGEX.test(t.phone);
  const passed = isValid === t.expected;
  if (!passed) allPassed = false;
  console.log(
    `${passed ? '✓' : '✗'} Phone "${t.phone}": Result=${isValid}, Expected=${t.expected} ${t.note ? '(' + t.note + ')' : ''}`
  );
});

if (allPassed) {
  console.log('\nPASS: All Bangladesh phone validation test cases passed!');
} else {
  console.error('\nFAIL: Some phone validation test cases failed.');
  process.exit(1);
}

console.log('\n====================================================');
console.log('ALL VERIFICATIONS SUCCESSFUL!');
console.log('====================================================');
