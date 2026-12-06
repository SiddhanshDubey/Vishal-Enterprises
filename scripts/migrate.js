"use strict";
/** Create/upgrade the database (runs all migrations). Safe to run repeatedly. */
const path = require("path");
const { loadEnv } = require("../server");
loadEnv();
const { initDb } = require("../src/db");
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, "..", "data", "app.db");
initDb(dbPath);
console.log(`Database ready: ${dbPath}`);
