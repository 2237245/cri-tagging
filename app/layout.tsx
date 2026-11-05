import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { DemoStoreProvider } from "@/lib/store";
import { Suspense } from "react";
import { RoleGate } from "@/components/RoleGate";
import { FeedbackRecorder } from "@/components/FeedbackRecorder";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "CAD Railway Industries · Project Sleeper Tagging Demo",
  description: "Phone-first demonstration of the Sleeper component tagging workflow",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <DemoStoreProvider>
          <Suspense fallback={null}><RoleGate>{children}</RoleGate></Suspense>
          <FeedbackRecorder />
        </DemoStoreProvider>
      </body>
    </html>
  );
}
