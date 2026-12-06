import { getDb } from "@/lib/db";
import { eventBus } from "@/lib/event-bus";

export function ensureTypingTable(): void {
  getDb().exec(`CREATE TABLE IF NOT EXISTS typing_status (
    user_id INTEGER PRIMARY KEY,
    display_name TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
}

// Marks a person as typing in the shared chat, or not, and tells every open client.
export function setTyping(userId: number, name: string, typing: boolean): void {
  console.debug("[chat/typing] User", userId, typing ? "started" : "stopped", "typing");
  ensureTypingTable();
  const db = getDb();
  if (typing) {
    db.prepare(`
      INSERT INTO typing_status (user_id, display_name, updated_at) VALUES (?, ?, datetime('now'))
      ON CONFLICT(user_id) DO UPDATE SET updated_at = datetime('now')
    `).run(userId, name);
  } else {
    db.prepare("DELETE FROM typing_status WHERE user_id = ?").run(userId);
  }
  eventBus.emit("chat:typing", { userId, name, typing });
}
