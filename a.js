import si from 'systeminformation'
import { execFile } from "child_process";
import { promisify } from "util";
import fs from 'fs'
const execFileAsync = promisify(execFile);

async function powershell(command) {
        try {
            const { stdout } = await execFileAsync(
                "powershell.exe",
                [
                    "-NoProfile",
                    "-NonInteractive",
                    "-ExecutionPolicy",
                    "Bypass",
                    "-Command",
                    command
                ],
                {
                    windowsHide: true,
                    maxBuffer: 50 * 1024 * 1024
                }
            );

            if (!stdout.trim()) {
                return null;
            }

            try {
                return JSON.parse(stdout);
            } catch {
                return stdout.trim();
            }
        } catch {
            return null;
        }
}
async function getNetworkUsage() {
        const a = await powershell(`
            Get-NetAdapterStatistics |
            Select-Object Name, ReceivedBytes, SentBytes |
            ConvertTo-Json -Compress
        `);

        await new Promise(r => setTimeout(r, 1000));

        const b = await powershell(`
            Get-NetAdapterStatistics |
            Select-Object Name, ReceivedBytes, SentBytes |
            ConvertTo-Json -Compress
        `);

        const r = b.find((n) => n.Name === "Wi-Fi").ReceivedBytes
                - a.find((n) => n.Name === "Wi-Fi").ReceivedBytes;

        const s = b.find((n) => n.Name === "Wi-Fi").SentBytes
                - a.find((n) => n.Name === "Wi-Fi").SentBytes;

        return { received: r, sent: s };
    }

console.time()
const ram = await si.mem()
console.timeEnd()

console.time()
const gpu = (await si.graphics()).controllers[0]
console.timeEnd()

console.time()
const disk = (await powershell(`
    Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk |
    Where-Object Name -eq "_Total" |
    Select-Object PercentDiskTime, DiskReadBytesPerSec, DiskWriteBytesPerSec |
    ConvertTo-Json -Compress`))
console.timeEnd()

console.time()
const net = await getNetworkUsage()
console.timeEnd()

console.time()
const file = fs.readFileSync('data/usage.jsonl', 'utf8').trim().split("\n")
console.timeEnd()

console.time()
const usageLines = file.filter(line => line.length > 0);
console.timeEnd()

console.time()
const history = usageLines.map(line => JSON.parse(line))
console.timeEnd()

console.time()
const dataA = (await si.currentLoad()).cpus[0].load
console.timeEnd()

console.time()
const dataB = (await si.cpuCurrentSpeed()).avg
console.timeEnd()