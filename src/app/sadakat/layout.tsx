import type { Metadata, Viewport } from "next";
import "./loyalty.css";

export const metadata: Metadata = {
  title: "Guytu Döner · Sadakat Kartı",
  description: "Her dürümde bir damga, 6 damgada 1 dürüm hediye.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f4d6bc",
};

export default function LoyaltyLayout({ children }: LayoutProps<"/sadakat">) {
  return <div className="loyalty-scene">{children}</div>;
}
