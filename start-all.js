/**
 * Starts all four isolated Flavoro Restaurant services concurrently:
 * 1. Public Customer Website (Port 3000 -> http://localhost:3000)
 * 2. Restaurant Management System (Port 3001 -> http://localhost:3001)
 * 3. Rider Delivery Portal App (Port 3002 -> http://localhost:3002)
 * 4. Real-Time Cross-URL Sync Hub (Port 5000 -> http://localhost:5000)
 */

import { spawn } from 'node:child_process';

console.log('═══════════════════════════════════════════════════════════════');
console.log('🚀 FLAVORO MULTI-URL RESTAURANT & RIDER ARCHITECTURE INITIALIZER');
console.log('═══════════════════════════════════════════════════════════════\n');

function runService(name, command, args) {
  let proc = spawn(command, args, { stdio: 'inherit', shell: true });
  proc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.log(`⚠️ [${name}] exited with code ${code}. Respawning in 1s...`);
      setTimeout(() => runService(name, command, args), 1000);
    }
  });
  return proc;
}

// 1. Start Sync Hub (Port 5000)
const syncServer = runService('SyncHub', 'node', ['sync-server.js']);

// 2. Start Public Customer Website (Port 3000)
const publicSite = runService('PublicSite', 'npx', ['vite', '--port', '3000']);

// 3. Start Standalone Restaurant Management System (Port 3001)
const rmsApp = runService('RMSApp', 'npx', ['vite', '--config', 'vite.rms.config.js']);

// 4. Start Standalone Rider Delivery Portal App (Port 3002)
const riderApp = runService('RiderApp', 'npx', ['vite', '--config', 'vite.rider.config.js']);

const cleanup = () => {
  console.log('\n🛑 Shutting down all Flavoro restaurant processes...');
  try { syncServer.kill(); } catch {}
  try { publicSite.kill(); } catch {}
  try { rmsApp.kill(); } catch {}
  try { riderApp.kill(); } catch {}
  process.exit();
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
