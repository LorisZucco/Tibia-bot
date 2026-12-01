import Database from "better-sqlite3";

const db = new Database("tibia-bot.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS watched_characters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    name TEXT NOT NULL COLLATE NOCASE,
    last_level INTEGER,
    last_death_time TEXT,
    UNIQUE (guild_id, name)
  )
`);

export function addCharacter(guildId, name, level, lastDeathTime) {
  const result = db
    .prepare(
      `INSERT OR IGNORE INTO watched_characters
       (guild_id, name, last_level, last_death_time)
       VALUES (?, ?, ?, ?)`
    )
    .run(guildId, name, level, lastDeathTime);
  return result.changes > 0; // false se já estava na lista
}

export function removeCharacter(guildId, name) {
  const result = db
    .prepare("DELETE FROM watched_characters WHERE guild_id = ? AND name = ?")
    .run(guildId, name);
  return result.changes > 0; // false se não estava na lista
}

export function listCharacters(guildId) {
  return db
    .prepare("SELECT * FROM watched_characters WHERE guild_id = ? ORDER BY name")
    .all(guildId);
}