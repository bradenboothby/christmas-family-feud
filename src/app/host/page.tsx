import type { Metadata } from "next";
import { HostSheet } from "@/components/host/HostSheet";

export const metadata: Metadata = {
  title: "Host Answer Sheet · The Merry Survey",
  robots: { index: false },
};

export default function HostPage() {
  return <HostSheet />;
}
