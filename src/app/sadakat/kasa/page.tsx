import type { Metadata } from "next";
import { KasaScreen } from "@/components/loyalty/KasaScreen";

export const metadata: Metadata = {
  title: "Guytu Döner · Kasa",
};

export default function KasaPage() {
  return <KasaScreen />;
}
