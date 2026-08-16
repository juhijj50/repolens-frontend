import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RepoLens — Chat with any GitHub repo",
  description:
    "Paste a public GitHub URL. Get a plain-English overview, a module diagram, and a chat that has actually read the code.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
