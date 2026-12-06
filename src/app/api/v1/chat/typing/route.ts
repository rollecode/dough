import { NextResponse } from "next/server";
import { apiRoute } from "@/lib/api-v1";
import { getDb } from "@/lib/db";
import { setTyping } from "@/lib/chat-typing";

// POST /api/v1/chat/typing { typing } - shows the partner "is typing" while the question is written.
export const POST = apiRoute("write", async (request, identity) => {
  const body = await request.json().catch(() => ({}));
  const user = getDb().prepare("SELECT display_name, email FROM users WHERE id = ?")
    .get(identity.userId) as { display_name: string | null; email: string } | undefined;
  if (!user) {
    return NextResponse.json({ error: "The key's user no longer exists" }, { status: 401 });
  }
  setTyping(identity.userId, user.display_name || user.email, Boolean(body.typing));
  return { success: true };
});
