import db from "../db/database";

export interface WebsiteReport {
  id?: number;
  url: string;
  https_enabled: boolean;
  ssl_valid: boolean;
  domain_age: number;
  blacklist_status: boolean;
  trust_score: number;
  risk_level: string;
  confidence_score: number;
  ai_analysis_summary: string;
  created_at?: string;
}

export const WebsiteModel = {
  create: (report: WebsiteReport) => {
    const stmt = db.prepare(`
      INSERT INTO websites_v2 (url, https_enabled, ssl_valid, domain_age, blacklist_status, trust_score, risk_level, confidence_score, ai_analysis_summary)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      report.url,
      report.https_enabled ? 1 : 0,
      report.ssl_valid ? 1 : 0,
      report.domain_age,
      report.blacklist_status ? 1 : 0,
      report.trust_score,
      report.risk_level,
      report.confidence_score,
      report.ai_analysis_summary
    );
    return info.lastInsertRowid;
  },

  findAll: () => {
    return db.prepare("SELECT * FROM websites_v2 ORDER BY created_at DESC").all() as WebsiteReport[];
  },

  findById: (id: number) => {
    return db.prepare("SELECT * FROM websites_v2 WHERE id = ?").get(id) as WebsiteReport | undefined;
  },

  delete: (id: number) => {
    return db.prepare("DELETE FROM websites_v2 WHERE id = ?").run(id);
  }
};
