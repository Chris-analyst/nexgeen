const { spawn } = require('child_process');
const path = require('path');

const drizzle = spawn('npx', ['drizzle-kit', 'push'], {
  cwd: path.resolve(__dirname, '..'),
  stdio: ['pipe', 'inherit', 'inherit']
});

// Automatically confirm by sending newline
setTimeout(() => {
  drizzle.stdin.write('\n');
}, 2000);

drizzle.on('close', (code) => {
  process.exit(code);
});
