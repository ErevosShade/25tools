import { generateToolMetadata } from "@/lib/generateToolMetadata";

export const metadata = generateToolMetadata("derivative-calculator");

export default function DerivativeCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
