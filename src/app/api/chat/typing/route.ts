import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureTypingTable, setTyping } from "@/lib/chat-typing";

// Simple typing indicator using household_settings
export async function GET() {
  try {
    const user = await getSession();
    if (!user) return NextResponse.json({ typing: null });

    ensureTypingTable();
    const db = getDb();

    // Get typing users (active in last 5 seconds), excluding current user
    const typingUsers = db
      .prepare("SELECT display_name FROM typing_status WHERE user_id != ? AND updated_at > datetime('now', '-5 seconds')")
      .all(user.id) as { display_name: string }[];

    return NextResponse.json({
      typing: typingUsers.length > 0 ? typingUsers.map((u) => u.display_name) : null,
    });
  } catch (error) {
    console.error("[chat/typing] GET error:", error);
    return NextResponse.json({ typing: null });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSession();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const { typing } = await request.json();
    setTyping(user.id, user.display_name || user.email, Boolean(typing));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[chat/typing] POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
