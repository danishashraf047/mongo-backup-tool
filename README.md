# MongoDB Backup & Restore Tool

A simple Node.js tool for backing up and restoring MongoDB databases using `mongodump` and `mongorestore`.

## Features

- ✅ Easy backup of MongoDB databases
- ✅ Restore from backup archives
- ✅ Gzip compression support
- ✅ Environment-based configuration
- ✅ Cross-platform support

## Prerequisites

Before using this tool, you need to have:

1. **Node.js** (v14 or higher)
2. **MongoDB Database Tools** (`mongodump` and `mongorestore`)
3. **MongoDB** (running locally or accessible remotely)

## Installation

### 1. Install MongoDB Database Tools

#### Option A: Using Homebrew (Recommended for macOS)

```bash
# Add MongoDB tap
brew tap mongodb/brew

# Install MongoDB Database Tools
brew install mongodb-database-tools
```

#### Option B: Manual Installation

1. Visit [MongoDB Database Tools Download Page](https://www.mongodb.com/try/download/database-tools)
2. Select your operating system (macOS) and architecture (Intel or ARM/Apple Silicon)
3. Download and extract the archive
4. Add the `bin` directory to your system PATH, or move the binaries to `/usr/local/bin/`

#### Option C: Install MongoDB Community Edition (includes tools)

If you want to install the full MongoDB Community Edition (which includes both the MongoDB server and database tools in one package):

```bash
brew install mongodb-community
```

**Note:** This is the same package used in the main installation guide above. If you install this, you don't need to separately install `mongodb-database-tools`.

### 2. Verify MongoDB Database Tools Installation

Check if the tools are installed correctly:

```bash
mongodump --version
mongorestore --version
```

You should see version information for both commands.

### 3. Install Project Dependencies

Clone or navigate to this project directory, then install npm dependencies:

```bash
npm install
```

This will install:
- `dotenv` - For environment variable management
- `cross-spawn` - For cross-platform process spawning

## Setting Up Local MongoDB

### 1. Install MongoDB (if not already installed)

#### Using Homebrew (macOS):
```bash
# Add MongoDB tap
brew tap mongodb/brew

# Install MongoDB Community Edition
brew install mongodb-community
```

#### Start MongoDB Service:
```bash
# Start MongoDB service
brew services start mongodb-community

# Or run MongoDB manually (without service)
mongod --config /usr/local/etc/mongod.conf
```

#### Stop MongoDB Service:
```bash
# Stop MongoDB service (when running as a service)
brew services stop mongodb-community

# If running manually, press Ctrl+C in the terminal where mongod is running
# Or find and kill the process:
ps aux | grep mongod
kill <process-id>
```

#### Verify MongoDB is Running:
```bash
# Check if MongoDB is running
brew services list | grep mongodb

# Or test connection
mongosh --eval "db.version()"
```

### 2. Connect to Local MongoDB

You can connect to MongoDB using the MongoDB Shell (`mongosh`):

```bash
# Connect to local MongoDB (default port 27017)
mongosh

# Or specify connection explicitly
mongosh mongodb://localhost:27017
```

### 3. Create a Database

**Important:** MongoDB doesn't have an explicit `CREATE DATABASE` command like SQL databases. Instead, databases are created automatically when you first insert data into them.

#### How to Create a Database (When No Database Exists):

The process is simple - use the `use` command to switch to a database, then insert data:

```javascript
// Command to "create" a database (switches to it, creates on first insert)
use my-database

// Insert data - this actually creates the database
db.collection-name.insertOne({ field: "value" })
```

**That's it!** The database is created automatically when you insert the first document.

#### Step-by-Step Database Creation:

```javascript
// Step 1: Switch to a database (this doesn't create it yet)
use my-database

// Step 2: Verify you're using the correct database
db

// Step 3: Create a collection and insert sample data
// This actually creates both the database and collection
db.users.insertOne({ name: "John Doe", email: "john@example.com" })

// Step 4: Verify the database was created
// Exit mongosh and run: show dbs (you'll see 'my-database' in the list)

// Step 5: View collections in the database
show collections

// Step 6: View documents in a collection
db.users.find()
```

#### Alternative: Create Database with Multiple Documents

```javascript
// Switch to your database
use myapp

// Insert multiple documents to create the database
db.products.insertMany([
  { name: "Product 1", price: 100 },
  { name: "Product 2", price: 200 }
])

// Verify database exists
show dbs
```

#### Quick Example: Creating a New Database from Scratch

If you have no database and want to create one, here are the exact commands:

```bash
# 1. Connect to MongoDB
mongosh

# 2. In MongoDB shell, switch to your new database
use my-new-database

# 3. Insert at least one document to create the database
db.test.insertOne({ message: "Hello, MongoDB!" })

# 4. Verify the database was created
show dbs
# You should now see 'my-new-database' in the list

# 5. Check your data
db.test.find()
```

**Key Commands Summary:**
- `use database-name` - Switch to a database (creates it when you insert data)
- `db.collection-name.insertOne({...})` - Insert one document (creates database + collection)
- `db.collection-name.insertMany([...])` - Insert multiple documents
- `show dbs` - List all databases
- `show collections` - List all collections in current database

**Important Notes:**
- In MongoDB, databases and collections are created automatically when you first write data to them
- The `use` command only switches to a database context - it doesn't create the database
- The database is actually created when you insert the first document
- Empty databases won't appear in `show dbs` until they contain data
- There is **no explicit CREATE DATABASE command** in MongoDB - just `use` + insert data

#### Verify Database Creation:

```bash
# Exit mongosh (type 'exit' or press Ctrl+D)
# Then reconnect and list all databases
mongosh
show dbs

# You should see your newly created database in the list
```

### 4. Understanding MongoDB Connection Strings for Local Databases

The connection string format for local MongoDB is:

```
mongodb://[host]:[port]/[database-name]
```

**Components:**
- **Host**: `localhost` (or `127.0.0.1`) for local MongoDB
- **Port**: `27017` (default MongoDB port)
- **Database Name**: The name of your database (e.g., `my-database`, `myapp`, `production`)

**Examples:**
- `mongodb://localhost:27017/my-database` - Connects to `my-database` on local MongoDB
- `mongodb://localhost:27017/myapp` - Connects to `myapp` database
- `mongodb://127.0.0.1:27017/test-db` - Alternative host format

### 5. Using Local Database in Configuration

After creating your database in MongoDB, you can use it in your `.env` file:

#### Example: Using the Same Database for Source and Target
```env
# .env file
SOURCE_MONGO_URI=mongodb://localhost:27017/my-database
TARGET_MONGO_URI=mongodb://localhost:27017/my-database
BACKUP_DIR=./backups
```

#### Example: Using Different Databases for Source and Target
```env
# .env file
# Source database (where you backup from)
SOURCE_MONGO_URI=mongodb://localhost:27017/production-db

# Target database (where you restore to)
TARGET_MONGO_URI=mongodb://localhost:27017/backup-db
BACKUP_DIR=./backups
```

#### Example: Backup from Production, Restore to Development
```env
# .env file
# Production database
SOURCE_MONGO_URI=mongodb://localhost:27017/production

# Development database
TARGET_MONGO_URI=mongodb://localhost:27017/development
BACKUP_DIR=./backups
```

### 6. Quick Setup Workflow

Here's a complete workflow to set up and use local MongoDB with this tool:

```bash
# 1. Start MongoDB (if not running)
brew services start mongodb-community

# 2. Connect to MongoDB shell
mongosh

# 3. In MongoDB shell, create and use a database
use myapp
db.users.insertOne({ name: "Test User", email: "test@example.com" })
exit

# 4. Create .env file in your project
cat > .env << EOF
SOURCE_MONGO_URI=mongodb://localhost:27017/myapp
TARGET_MONGO_URI=mongodb://localhost:27017/myapp
BACKUP_DIR=./backups
EOF

# 5. Create a backup
npm run backup

# 6. (Optional) Create a new database for restore testing
mongosh -eval "use myapp-restore; db.test.insertOne({message: 'test'})"

# 7. Update .env to restore to different database
# Edit .env: TARGET_MONGO_URI=mongodb://localhost:27017/myapp-restore

# 8. Restore from backup
npm run restore backups/backup-YYYY-MM-DDTHH-MM-SS-sssZ.archive
```

### 7. Useful MongoDB Commands

Here are some helpful commands for working with local MongoDB:

```javascript
// List all databases
show dbs

// Switch to a database
use database-name

// Show current database
db

// List collections in current database
show collections

// Count documents in a collection
db.collection-name.countDocuments()

// View all documents in a collection
db.collection-name.find().pretty()

// Drop a database (be careful!)
db.dropDatabase()

// Drop a collection
db.collection-name.drop()
```

## Configuration

### 1. Create Environment File

Create a `.env` file in the project root directory:

```bash
cp .env.example .env
```

Or create it manually with the following content:

```env
# MongoDB Connection URIs
SOURCE_MONGO_URI=mongodb://localhost:27017/source-database
TARGET_MONGO_URI=mongodb://localhost:27017/target-database

# Backup Directory (optional, defaults to ./backups)
BACKUP_DIR=./backups
```

### 2. Configure MongoDB Connection Strings

Edit the `.env` file with your MongoDB connection details:

#### Local MongoDB Example:
```env
SOURCE_MONGO_URI=mongodb://localhost:27017/my-database
TARGET_MONGO_URI=mongodb://localhost:27017/my-database
```

#### MongoDB Atlas (Cloud) Example:
```env
SOURCE_MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name?retryWrites=true&w=majority
TARGET_MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name?retryWrites=true&w=majority
```

#### MongoDB with Authentication Example:
```env
SOURCE_MONGO_URI=mongodb://username:password@localhost:27017/database-name?authSource=admin
TARGET_MONGO_URI=mongodb://username:password@localhost:27017/database-name?authSource=admin
```

### 3. Configuration Options

- **SOURCE_MONGO_URI**: MongoDB connection string for the source database (used for backups)
- **TARGET_MONGO_URI**: MongoDB connection string for the target database (used for restores)
- **BACKUP_DIR**: Directory where backup files will be stored (defaults to `./backups` if not specified)

## Usage

### Creating a Backup

To create a backup of your MongoDB database:

```bash
npm run backup
```

Or directly:

```bash
node backup.js
```

The backup will be:
- Saved in the directory specified by `BACKUP_DIR` (or `./backups` by default)
- Named with a timestamp: `backup-YYYY-MM-DDTHH-MM-SS-sssZ.archive`
- Compressed with gzip

**Example output:**
```
📦 Starting MongoDB backup...
📁 Output: /path/to/backups/backup-2024-01-15T10-30-45-123Z.archive
✅ Backup completed successfully
```

### Restoring from a Backup

To restore a database from a backup file:

```bash
npm run restore backups/backup-2024-01-15T10-30-45-123Z.archive
```

Or directly:

```bash
node restore.js backups/backup-2024-01-15T10-30-45-123Z.archive
```

**Important Notes:**
- The restore operation uses the `--drop` flag, which will **drop existing collections** before restoring
- Make sure you have the correct `TARGET_MONGO_URI` configured in your `.env` file
- The backup file path can be relative or absolute

**Example output:**
```
♻️ Restoring MongoDB backup...
📦 Source: /path/to/backups/backup-2024-01-15T10-30-45-123Z.archive
✅ Restore completed successfully
```

## Examples

### Example 1: Backup Local Database

```bash
# .env file
SOURCE_MONGO_URI=mongodb://localhost:27017/myapp

# Run backup
npm run backup
```

### Example 2: Restore to Different Database

```bash
# .env file
TARGET_MONGO_URI=mongodb://localhost:27017/myapp-restored

# Run restore
npm run restore backups/backup-2024-01-15T10-30-45-123Z.archive
```

### Example 3: Backup from MongoDB Atlas

```bash
# .env file
SOURCE_MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/production?retryWrites=true&w=majority
BACKUP_DIR=./production-backups

# Run backup
npm run backup
```

## Troubleshooting

### Error: "mongodump: command not found"

**Solution:** MongoDB Database Tools are not installed or not in your PATH. Follow the installation instructions above.

### Error: "SOURCE_MONGO_URI not set" or "TARGET_MONGO_URI not set"

**Solution:** Make sure you have created a `.env` file in the project root with the required environment variables.

### Error: "Backup file not found"

**Solution:** Check that the backup file path is correct. Use relative paths from the project root or absolute paths.

### Error: Authentication failed

**Solution:** Verify your MongoDB connection string includes correct credentials and authentication database:
```
mongodb://username:password@host:port/database?authSource=admin
```

### Error: Connection refused

**Solution:** 
- Ensure MongoDB is running (for local installations)
- Check that the connection string is correct
- Verify network connectivity for remote databases
- Check firewall settings

### Permission Errors

**Solution:** Ensure you have:
- Read access to the source database
- Write access to the target database
- Write permissions for the backup directory

### Warning: "0 document(s) restored successfully"

**Symptoms:** Restore completes with exit code 0, but shows "0 document(s) restored successfully"

**Possible Causes:**
- The source database was empty when the backup was created
- The backup file is corrupted or incomplete
- Version mismatch between backup and restore MongoDB versions
- The backup was created from a different database than expected

**Solutions:**
1. Verify the backup file contains data:
   ```bash
   # Check backup file size (should not be very small)
   ls -lh backups/backup-*.archive
   ```

2. Verify the source database had data when backed up:
   ```bash
   # Connect to source database and check
   mongosh "mongodb://localhost:27017/your-database"
   db.collection-name.countDocuments()
   ```

3. Try creating a new backup and restore again

4. Check if you're restoring to the correct database name in `TARGET_MONGO_URI`

### Warning: "Cross-version dump & restore is unsupported"

**Symptoms:** Warning message about version mismatch (e.g., "This archive came from MongoDB 8.0.17, but you are restoring to 8.2.3")

**Explanation:** This warning appears when the MongoDB version used to create the backup differs from the version used to restore.

**Solutions:**
- **Recommended:** Use the same MongoDB version for both backup and restore
- **If versions must differ:** Minor version differences (e.g., 8.0.x to 8.0.y) usually work, but major version differences may cause issues
- **Verify data:** After restore, always verify your data integrity, especially with version mismatches
- **Check versions:**
  ```bash
  # Check MongoDB version
  mongosh --eval "db.version()"
  
  # Check mongodump/mongorestore versions
  mongodump --version
  mongorestore --version
  ```

### Warning: "--db and --collection flags are deprecated"

**Symptoms:** Deprecation warning about `--db` and `--collection` flags

**Explanation:** This is an informational warning from MongoDB tools. It doesn't affect functionality but indicates that newer MongoDB versions prefer different flags.

**Solution:** This warning can be safely ignored. It's generated by MongoDB's internal tools and doesn't impact the restore process.

## File Structure

```
mongo-backup-tool/
├── backup.js          # Backup script
├── restore.js         # Restore script
├── config.js          # Configuration loader
├── package.json       # Project dependencies
├── .env              # Environment variables (create this)
├── .env.example      # Example environment file
├── .gitignore        # Git ignore rules
├── README.md         # This file
└── backups/          # Backup files directory (created automatically)
```

## Security Notes

- **Never commit your `.env` file** to version control
- Keep your MongoDB credentials secure
- Use environment-specific `.env` files for different environments
- Consider using MongoDB connection string with IP whitelisting for production

## License

This project is open source and available for use.

## Support

For issues related to:
- **MongoDB Database Tools**: Visit [MongoDB Documentation](https://docs.mongodb.com/database-tools/)
- **This tool**: Check the troubleshooting section above or review the code

---

## Maintainer

**Danish Ashraf**  
📧 Email: [danish.ashraf@codehills.net](mailto:danish.ashraf@codehills.net)  
🌐 Website: [https://codehills.net](https://codehills.net)

---

## License

This project is maintained by **CodeHills**.  
You are free to use, modify, and distribute this tool in accordance with the project’s license.