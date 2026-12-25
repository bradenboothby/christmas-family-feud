import { MAX_NAME_LENGTH } from "@/lib/buzzer/buzzer";
import { runBuzzerCommand, type BuzzerCommand } from "@/lib/show/store";

/**
 * `{ action: "open" | "close" }` from the host, `{ action: "buzz", team, name, deviceId }`
 * from a team's phone. Answers with the resulting buzzer state.
 */
export async function POST(request: Request) {
  const command = parseCommand(await request.json().catch(() => null));
  if (!command) return Response.json({ error: "Invalid buzzer command" }, { status: 400 });
  return Response.json(runBuzzerCommand(command, Date.now()));
}

function parseCommand(value: unknown): BuzzerCommand | null {
  if (typeof value !== "object" || value === null) return null;
  const body = value as Record<string, unknown>;
  if (body.action === "open" || body.action === "close") return { action: body.action };
  if (body.action !== "buzz") return null;

  const { team, name, deviceId } = body;
  if (team !== "a" && team !== "b") return null;
  if (typeof deviceId !== "string" || deviceId.length === 0 || deviceId.length > 64) return null;
  const cleanName = typeof name === "string" ? name.slice(0, MAX_NAME_LENGTH * 2) : null;
  return { action: "buzz", team, name: cleanName, deviceId };
}
