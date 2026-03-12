import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "飲みゲー",
  description: "飲み会を盛り上げるゲームアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="min-h-dvh bg-dark-bg text-white antialiased">
        <main className="mx-auto max-w-md px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
