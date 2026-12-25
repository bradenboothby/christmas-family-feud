import { networkInterfaces } from "node:os";

/**
 * This machine's address on the home network (e.g. 192.168.0.212), so phones can
 * reach the server. Prefers Wi-Fi/Ethernet (en*, eth*, wlan*) over VPNs and bridges.
 */
export function lanAddress(): string | null {
  const candidates = Object.entries(networkInterfaces()).flatMap(([name, addresses]) =>
    (addresses ?? [])
      .filter((address) => address.family === "IPv4" && !address.internal)
      .map((address) => ({ name, address: address.address })),
  );
  const preferred = candidates.find(({ name }) => /^(en|eth|wlan)/.test(name));
  return (preferred ?? candidates[0])?.address ?? null;
}
