import type { Metadata } from "next";
import { TvApp } from "@/components/tv/TvApp";

export const metadata: Metadata = {
  title: "The Merry Survey",
};

export default function TvPage() {
  return <TvApp />;
}
