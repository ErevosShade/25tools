import { generateToolMetadata } from "@/lib/generateToolMetadata";

export const metadata = generateToolMetadata("integral-calculator");

export default function IntegralCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
