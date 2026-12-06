import { NextResponse } from "next/server";
import { apiRoute } from "@/lib/api-v1";
import { getDb } from "@/lib/db";
import { eventBus } from "@/lib/event-bus";
import { respondToChat, type ChatUser } from "@/lib/ai/chat-respond";

// GET /api/v1/chat - the household's shared conversation so far, oldest first, as the web shows it.
// ?limit= caps the page; the default is what a phone screen can scroll through without asking for more.
export const GET = apiRoute("read", (request, identity) => {
  const limit = Math.min(200, Math.max(1, Number(new URL(request.url).searchParams.get("limit")) || 50));
  const rows = getDb()
    .prepare(
      "SELECT m.id, m.role, m.content, m.created_at, m.user_id, u.display_name FROM chat_messages m " +
        "LEFT JOIN users u ON u.id = m.user_id ORDER BY m.id DESC LIMIT ?"
    )
    .all(limit) as {
      id: number; role: string; content: string; created_at: string; user_id: number | null; display_name: string | null;
    }[];

  const messages = rows
    .reverse()
    .map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      created_at: m.created_at,
      sender: m.role === "assistant" ? "" : m.display_name ?? "",
      mine: m.role === "user" && m.user_id === identity.userId,
    }));

  console.debug("[api/v1/chat] Loaded", messages.length, "shared messages for user", identity.userId);
  return { messages, count: messages.length, me: identity.userId };
});

// POST /api/v1/chat { messages } - ask Dougie. The whole conversation is sent, the way the web page
// sends it, and the question and the answer are both kept so either client sees the same history.
export const POST = apiRoute("write", async (request, identity) => {
  const body = await request.json().catch(() => ({}));
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "messages (array) required" }, { status: 400 });
  }

  const db = getDb();
  const user = db
    .prepare("SELECT id, locale, display_name FROM users WHERE id = ?")
    .get(identity.userId) as ChatUser | undefined;
  if (!user) {
    return NextResponse.json({ error: "The key's user no longer exists" }, { status: 401 });
  }

  const last = body.messages[body.messages.length - 1];
  if (last?.role === "user" && typeof last.content === "string") {
    const saved = db.prepare("INSERT INTO chat_messages (user_id, role, content) VALUES (?, ?, ?)")
      .run(identity.userId, "user", last.content);
    // The web and the partner's phone show the question the moment it is asked, as they do the answer.
    eventBus.emit("chat:message", {
      id: saved.lastInsertRowid,
      role: "user",
      content: last.content,
      sender: user.display_name ?? "",
      userId: identity.userId,
    });
  }

  const message = await respondToChat(user, body, request);
  return { message };
});
