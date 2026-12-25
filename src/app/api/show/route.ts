import { connection } from "next/server";
import { teamViewOf, type StreamMessage } from "@/lib/show/messages";
import { publishShow, subscribe, type Snapshot, type Viewer } from "@/lib/show/store";
import { isShowState, type PublishResult } from "@/lib/show/types";

const KEEP_ALIVE_MS = 15_000;
const encoder = new TextEncoder();

/**
 * Server-sent events stream of the show. `?role=tv|host|viewer` get everything;
 * `?role=buzzer&team=a|b` (team phones) get a slim view without survey answers.
 */
export async function GET(request: Request) {
  await connection();
  const viewer = viewerFrom(new URL(request.url).searchParams);

  let stop = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          stop(); // the stream was closed under us
        }
      };
      const sendSnapshot = (snapshot: Snapshot) => {
        send(`data: ${JSON.stringify(messageFor(viewer, snapshot))}\n\n`);
      };

      const unsubscribe = subscribe(sendSnapshot, viewer); // sends the current state right away
      const keepAlive = setInterval(() => send(": keep-alive\n\n"), KEEP_ALIVE_MS);
      stop = () => {
        unsubscribe();
        clearInterval(keepAlive);
      };
      request.signal.addEventListener("abort", stop);
    },
    cancel() {
      stop();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

/** The host page publishes the latest show here. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!isShowState(body)) {
    return Response.json({ error: "Invalid show state" }, { status: 400 });
  }
  publishShow(body);
  const result: PublishResult = { serverTime: Date.now() };
  return Response.json(result);
}

function viewerFrom(params: URLSearchParams): Viewer {
  const role = params.get("role");
  if (role === "buzzer") return { role, team: params.get("team") === "b" ? "b" : "a" };
  if (role === "tv" || role === "host") return { role };
  return { role: "viewer" };
}

function messageFor(viewer: Viewer, snapshot: Snapshot): StreamMessage {
  const { show, buzzer, connections, pause } = snapshot;
  const serverTime = Date.now();
  if (viewer.role === "buzzer") {
    return { kind: "buzzer", view: teamViewOf(show), buzzer, pause, serverTime };
  }
  return { kind: "stage", show, buzzer, connections, pause, serverTime };
}
