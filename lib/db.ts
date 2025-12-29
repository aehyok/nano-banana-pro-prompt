import Database from "better-sqlite3";
import path from "path";
import { ImageData } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "database.db");

// Create database instance
let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    // Ensure data directory exists
    const fs = require("fs");
    const dataDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL"); // Write-Ahead Logging for better performance
    initializeDatabase(db);
  }
  return db;
}

function initializeDatabase(database: Database.Database): void {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS image_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      value TEXT NOT NULL,
      image_base64 TEXT NOT NULL,
      original_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `;
  database.exec(createTableSQL);
}

// Prepared statements
export function insertImage(
  value: string,
  imageBase64: string,
  originalUrl: string | null = null
): void {
  const database = getDatabase();
  const stmt = database.prepare(`
    INSERT INTO image_data (value, image_base64, original_url, created_at)
    VALUES (?, ?, ?, datetime('now'))
  `);
  stmt.run(value, imageBase64, originalUrl);
}

export function insertImageBatch(
  items: Array<{
    value: string;
    imageBase64: string;
    originalUrl: string | null;
  }>
): void {
  const database = getDatabase();
  const stmt = database.prepare(`
    INSERT INTO image_data (value, image_base64, original_url, created_at)
    VALUES (?, ?, ?, datetime('now'))
  `);

  type BatchItem = {
    value: string;
    imageBase64: string;
    originalUrl: string | null;
  };

  const insertMany = database.transaction((batchItems: BatchItem[]) => {
    for (const item of batchItems) {
      stmt.run(item.value, item.imageBase64, item.originalUrl);
    }
  });

  insertMany(items);
}

export function getAllImages(): ImageData[] {
  const database = getDatabase();
  const stmt = database.prepare("SELECT * FROM image_data ORDER BY id DESC");
  return stmt.all() as ImageData[];
}

export function getImagesCount(): number {
  const database = getDatabase();
  const stmt = database.prepare("SELECT COUNT(*) as count FROM image_data");
  const result = stmt.get() as { count: number };
  return result.count;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
