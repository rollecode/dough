import { getSession } from "@/lib/auth";
import { eventStream } from "@/lib/event-stream";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSession();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }
  return eventStream(user.id);
}
