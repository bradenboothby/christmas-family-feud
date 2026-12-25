import { connection } from "next/server";
import QRCode from "qrcode";
import { TEAM_IDS, type TeamId } from "@/lib/game/types";
import { lanAddress } from "@/lib/network/lanAddress";
import { BUZZER_PATHS, type JoinInfo } from "@/lib/buzzer/join";

/** The buzzer links for each team, as text and as QR code SVGs, for the TV to show. */
export async function GET(request: Request) {
  await connection();
  const requestUrl = new URL(request.url);
  const host = lanAddress() ?? requestUrl.hostname;
  const port = requestUrl.port ? `:${requestUrl.port}` : "";
  const base = `http://${host}${port}`;

  const entries = await Promise.all(
    TEAM_IDS.map(async (team): Promise<[TeamId, JoinInfo["teams"][TeamId]]> => {
      const url = `${base}${BUZZER_PATHS[team]}`;
      const qrSvg = await QRCode.toString(url, {
        type: "svg",
        margin: 1,
        errorCorrectionLevel: "M",
      });
      return [team, { url, qrSvg }];
    }),
  );

  const info: JoinInfo = { teams: Object.fromEntries(entries) as JoinInfo["teams"] };
  return Response.json(info);
}
