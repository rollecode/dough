import { test } from "node:test";
import assert from "node:assert/strict";
import { getDb } from "@/lib/db";
import { generateApiKey } from "@/lib/api-auth";
import { GET as chatHistory } from "@/app/api/v1/chat/route";
import { GET as events } from "@/app/api/v1/events/route";
import { setTyping } from "@/lib/chat-typing";

function keyFor(userId: number): string {
  const { key, prefix, hash } = generateApiKey();
  getDb().prepare("INSERT INTO api_keys (user_id, name, key_prefix, key_hash, scopes) VALUES (?, 'app', ?, ?, 'read,write')")
    .run(userId, prefix, hash);
  return key;
}

const asKey = (key: string) => ({ headers: { Authorization: `Bearer ${key}` } });

test("the app's chat holds both partners' messages, each marked as mine or not", async () => {
  const db = getDb();
  db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash, display_name) VALUES (31, 'a@example.com', 'x', 'Alex')").run();
  db.prepare("INSERT OR IGNORE INTO users (id, email, password_hash, display_name) VALUES (32, 'b@example.com', 'x', 'Sam')").run();
  db.prepare("INSERT INTO chat_messages (user_id, role, content) VALUES (31, 'user', 'mine'), (32, 'user', 'theirs'), (32, 'assistant', 'answer')").run();

  const response = await chatHistory(new Request("http://localhost/api/v1/chat", asKey(keyFor(31))));
  const body = await response.json();

  assert.equal(body.me, 31);
  assert.deepEqual(
    body.messages.map((m: { content: string; sender: string; mine: boolean }) => [m.content, m.sender, m.mine]),
    [["mine", "Alex", true], ["theirs", "Sam", false], ["answer", "", false]]
  );
});

test("the app hears the household live through its key", async () => {
  const response = await events(new Request("http://localhost/api/v1/events", asKey(keyFor(31))));
  assert.equal(response.headers.get("Content-Type"), "text/event-stream");

  const reader = response.body!.getReader();
  await reader.read(); // the opening comment
  setTyping(32, "Sam", true);
  const { value } = await reader.read();
  assert.match(new TextDecoder().decode(value), /^event: chat:typing\ndata: \{"userId":32,"name":"Sam","typing":true\}/);
  await reader.cancel();

  const refused = await events(new Request("http://localhost/api/v1/events"));
  assert.equal(refused.status, 401);
});
