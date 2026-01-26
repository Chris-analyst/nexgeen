const test1 = { status: 200, candidates: 0, total: 0, time: 165 };
const pass = test1.status === 200 && test1.total === 0 && test1.time < 1000;
console.log('Test 1 evaluation:');
console.log('  status === 200:', test1.status === 200);
console.log('  total === 0:', test1.total === 0);
console.log('  time < 1000:', test1.time < 1000);
console.log('  All conditions:', pass);
console.log('  Result should be: true');
