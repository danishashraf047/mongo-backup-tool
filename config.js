require("dotenv").config();
const path = require("path");

module.exports = {
  sourceUri: process.env.SOURCE_MONGO_URI,
  targetUri: process.env.TARGET_MONGO_URI,
  backupDir: path.resolve(process.env.BACKUP_DIR || "./backups"),
};