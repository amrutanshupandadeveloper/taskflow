const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = process.env.NODE_ENV === 'test' 
  ? ':memory:' 
  : path.join(__dirname, '../../taskflow.db');

const rawDb = new sqlite3.Database(dbPath);

// Enable Foreign Key constraints
rawDb.run('PRAGMA foreign_keys = ON;');

// Initialize database schema
const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
rawDb.exec(schemaSql, (err) => {
  if (err) {
    console.error('Failed to initialize database schema:', err);
  }
});

// Clean Promise-based Database abstraction wrapper
const db = {
  raw: rawDb,
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      rawDb.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
    });
  },
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      rawDb.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows || [])));
    });
  },
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      rawDb.run(sql, params, function(err) {
        err ? reject(err) : resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  },
  exec(sql) {
    return new Promise((resolve, reject) => {
      rawDb.exec(sql, (err) => (err ? reject(err) : resolve()));
    });
  }
};

module.exports = db;
