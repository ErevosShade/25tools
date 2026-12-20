import type { Metadata } from "next";
import { generateToolMetadata } from "@/lib/generateToolMetadata";

export const metadata: Metadata = generateToolMetadata("pomodoro-timer");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
