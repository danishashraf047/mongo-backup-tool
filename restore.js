const { spawn } = require("cross-spawn");
const fs = require("fs");
const path = require("path");
const { targetUri, backupDir } = require("./config");

if (!targetUri) {
  console.error("❌ TARGET_MONGO_URI not set");
  process.exit(1);
}

const backupFile = process.argv[2];

if (!backupFile) {
  console.error("❌ Please provide backup file path");
  console.log("Usage: node restore.js backups/backup-xxx.archive");
  process.exit(1);
}

const fullPath = path.resolve(backupFile);

if (!fs.existsSync(fullPath)) {
  console.error("❌ Backup file not found:", fullPath);
  process.exit(1);
}

console.log("♻️ Restoring MongoDB backup...");
console.log("📦 Source:", fullPath);

const restore = spawn("mongorestore", [
  `--uri=${targetUri}`,
  `--archive=${fullPath}`,
  "--gzip",
  "--drop",
]);

let stdout = "";
let stderr = "";
let hasVersionWarning = false;
let documentCount = null;

restore.stdout.on("data", (data) => {
  const output = data.toString();
  stdout += output;
  console.log(output);
  
  // Detect document count from output
  const docMatch = output.match(/(\d+)\s+document\(s\)\s+restored\s+successfully/);
  if (docMatch) {
    documentCount = parseInt(docMatch[1], 10);
  }
});

restore.stderr.on("data", (data) => {
  const output = data.toString();
  stderr += output;
  console.error(output);
  
  // Detect version mismatch warning
  if (output.includes("Cross-version dump & restore is unsupported")) {
    hasVersionWarning = true;
  }
});

restore.on("close", (code) => {
  if (code === 0) {
    // Check if documents were actually restored
    if (documentCount !== null && documentCount === 0) {
      console.warn("⚠️  Warning: Restore completed but 0 documents were restored.");
      console.warn("   This might indicate:");
      console.warn("   - The backup file is empty or contains no data");
      console.warn("   - The source database was empty when backed up");
      console.warn("   - There may be a compatibility issue");
    } else if (documentCount !== null) {
      console.log(`✅ Restore completed successfully (${documentCount} document(s) restored)`);
    } else {
      console.log("✅ Restore completed successfully");
    }
    
    // Warn about version mismatch
    if (hasVersionWarning) {
      console.warn("⚠️  Warning: Version mismatch detected between backup and restore.");
      console.warn("   Cross-version restore may cause data corruption.");
      console.warn("   Consider using the same MongoDB version for backup and restore.");
    }
  } else {
    console.error("❌ Restore failed with code:", code);
    process.exit(1);
  }
});