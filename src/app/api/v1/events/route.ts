import { apiRoute } from "@/lib/api-v1";
import { eventStream } from "@/lib/event-stream";

export const dynamic = "force-dynamic";

// GET /api/v1/events - the same live stream the web listens to, opened with an API key.
export const GET = apiRoute("read", (_request, identity) => eventStream(identity.userId));
