import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Promoter OS — Box Boys Rising Radar",
  description: "AI-powered live booking intelligence platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
