import Database from "better-sqlite3";

const db = new Database("tibia-bot.db");

// Tabela que você já tinha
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

// Tabela NOVA: cole aqui, depois do `); acima
db.exec(`
  CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT PRIMARY KEY,
    channel_id TEXT NOT NULL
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

// ===== Funções NOVAS: cole tudo daqui até o final do arquivo =====

export function setNotificationChannel(guildId, channelId) {
  db.prepare(
    `INSERT INTO guild_settings (guild_id, channel_id) VALUES (?, ?)
     ON CONFLICT(guild_id) DO UPDATE SET channel_id = excluded.channel_id`
  ).run(guildId, channelId);
}

export function getNotificationChannel(guildId) {
  const row = db
    .prepare("SELECT channel_id FROM guild_settings WHERE guild_id = ?")
    .get(guildId);
  return row?.channel_id ?? null;
}

export function listAllCharacters() {
  return db.prepare("SELECT * FROM watched_characters").all();
}

export function updateCharacterState(id, level, lastDeathTime) {
  db.prepare(
    "UPDATE watched_characters SET last_level = ?, last_death_time = ? WHERE id = ?"
  ).run(level, lastDeathTime, id);
}