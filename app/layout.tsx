import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Learn English - Typing Practice",
  description: "Interactive typing interface for English phrases",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
