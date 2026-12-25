import { connection } from "next/server";
import { currentShow, publishShow, subscribeToShow, type ViewerRole } from "@/lib/show/store";
import {
  isShowState,
  type PublishResult,
  type ShowMessage,
  type ShowState,
} from "@/lib/show/types";

const KEEP_ALIVE_MS = 15_000;
const encoder = new TextEncoder();

/**
 * Server-sent events stream of the show. The TV page (`?role=tv`) and the answer
 * sheet listen here; each message is a ShowMessage as JSON.
 */
export async function GET(request: Request) {
  await connection();
  const role: ViewerRole = new URL(request.url).searchParams.get("role") === "tv" ? "tv" : "viewer";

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
      const sendState = (show: ShowState) => {
        const message: ShowMessage = { show, serverTime: Date.now() };
        send(`data: ${JSON.stringify(message)}\n\n`);
      };

      const initial = currentShow();
      if (initial) sendState(initial);

      const unsubscribe = subscribeToShow(sendState, role);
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
  const result: PublishResult = { tvScreens: publishShow(body), serverTime: Date.now() };
  return Response.json(result);
}
