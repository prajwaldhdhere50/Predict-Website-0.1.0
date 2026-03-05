import Database from "better-sqlite3";
import path from "path";

const dbPath = path.resolve(process.cwd(), "trustscan.db");
const db = new Database(dbPath);

export const initDb = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS websites_v2 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      https_enabled BOOLEAN NOT NULL,
      ssl_valid BOOLEAN NOT NULL,
      domain_age INTEGER NOT NULL,
      blacklist_status BOOLEAN NOT NULL,
      trust_score INTEGER NOT NULL,
      risk_level TEXT NOT NULL,
      confidence_score INTEGER NOT NULL,
      ai_analysis_summary TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
};

export default db;
