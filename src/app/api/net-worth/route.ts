import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { netWorthHistory, saveNetWorth } from "@/lib/net-worth-history";

export async function GET() {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const db = getDb();
    const snapshots = netWorthHistory(db);

    console.debug("[net-worth] Loaded", snapshots.length, "snapshots for user", user.id);

    return NextResponse.json({ snapshots });
  } catch (error) {
    console.error("[net-worth] GET error:", error);
    return NextResponse.json({ snapshots: [] }, { status: 500 });
  }
}

export async function POST() {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const db = getDb();

    console.info("[net-worth] Taking snapshot for user", user.id);
    const snapshot = saveNetWorth(db);
    console.info("[net-worth] Snapshot saved:", snapshot);

    return NextResponse.json({ success: true, snapshot });
  } catch (error) {
    console.error("[net-worth] POST error:", error);
    return NextResponse.json({ error: "Failed to take snapshot" }, { status: 500 });
  }
}
