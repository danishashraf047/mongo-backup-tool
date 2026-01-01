const { spawn } = require("cross-spawn");
const fs = require("fs");
const path = require("path");
const { sourceUri, backupDir } = require("./config");

if (!sourceUri) {
  console.error("❌ SOURCE_MONGO_URI not set");
  process.exit(1);
}

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupFile = path.join(backupDir, `backup-${timestamp}.archive`);

console.log("📦 Starting MongoDB backup...");
console.log("📁 Output:", backupFile);

const dump = spawn("mongodump", [
  `--uri=${sourceUri}`,
  `--archive=${backupFile}`,
  "--gzip",
]);

let stdout = "";
let stderr = "";

dump.stdout.on("data", (data) => {
  const output = data.toString();
  stdout += output;
  console.log(output);
});

dump.stderr.on("data", (data) => {
  const output = data.toString();
  stderr += output;
  console.error(output);
});

dump.on("close", (code) => {
  if (code === 0) {
    // Check backup file size to warn if it's suspiciously small
    try {
      const stats = fs.statSync(backupFile);
      const fileSizeMB = stats.size / (1024 * 1024);
      
      if (fileSizeMB < 0.1) {
        console.warn("⚠️  Warning: Backup file is very small (" + fileSizeMB.toFixed(2) + " MB).");
        console.warn("   This might indicate the source database is empty or contains no data.");
      }
      
      console.log("✅ Backup completed successfully");
      console.log(`📊 Backup file size: ${fileSizeMB.toFixed(2)} MB`);
    } catch (err) {
      console.log("✅ Backup completed successfully");
    }
  } else {
    console.error("❌ Backup failed with code:", code);
    process.exit(1);
  }
});