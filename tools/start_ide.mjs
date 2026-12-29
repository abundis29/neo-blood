import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const rootDir = resolve(__dirname, '..');

// Ensure the IDE binary exists
const serverPath = resolve(rootDir, 'build/neo-compiler'); // Assuming neo-compiler is the server
// Actually, I should use the http_server.c binary if it exists
const httpServerPath = resolve(rootDir, 'build/neo_http_server');

const child = spawn(httpServerPath, [], {
  stdio: 'inherit',
  cwd: rootDir
});

child.on('close', (code) => {
  console.log('Neo IDE server exited with code ' + code);
});
