import { apiRoute } from "@/lib/api-v1";
import { getDb } from "@/lib/db";
import { eventBus } from "@/lib/event-bus";
import { saveNetWorth } from "@/lib/net-worth-history";

// POST /api/v1/net-worth/snapshot (write) - record what everything is worth today, which is what
// the net worth chart is drawn from. Taking one twice in a day overwrites the day's figure.
export const POST = apiRoute("write", () => {
  const snapshot = saveNetWorth(getDb());

  eventBus.emit("data:updated", { source: "api-v1-net-worth-snapshot" });
  console.info("[api/v1/net-worth/snapshot]", snapshot.date, snapshot.net_worth);
  return { success: true, snapshot };
});
