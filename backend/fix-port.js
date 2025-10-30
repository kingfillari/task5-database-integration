// fix-port.js - Script to kill processes using port 3000
const { exec } = require('child_process');
const os = require('os');

const platform = os.platform();

console.log('🔧 Fixing port issues...');

if (platform === 'win32') {
    // Windows
    exec('netstat -ano | findstr :3000', (error, stdout, stderr) => {
        if (error) {
            console.log('✅ Port 3000 is free');
            return;
        }
        
        const lines = stdout.split('\n');
        lines.forEach(line => {
            if (line.includes('LISTENING')) {
                const parts = line.trim().split(/\s+/);
                const pid = parts[parts.length - 1];
                console.log(`🔄 Killing process with PID: ${pid}`);
                exec(`taskkill /PID ${pid} /F`, (err, stdout, stderr) => {
                    if (err) {
                        console.log(`❌ Could not kill process ${pid}`);
                    } else {
                        console.log(`✅ Successfully killed process ${pid}`);
                    }
                });
            }
        });
    });
} else {
    // Linux/Mac
    exec('lsof -ti:3000', (error, stdout, stderr) => {
        if (error) {
            console.log('✅ Port 3000 is free');
            return;
        }
        
        const pids = stdout.trim().split('\n');
        pids.forEach(pid => {
            if (pid) {
                console.log(`🔄 Killing process with PID: ${pid}`);
                exec(`kill -9 ${pid}`, (err, stdout, stderr) => {
                    if (err) {
                        console.log(`❌ Could not kill process ${pid}`);
                    } else {
                        console.log(`✅ Successfully killed process ${pid}`);
                    }
                });
            }
        });
    });
}