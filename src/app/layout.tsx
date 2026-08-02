import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "12 стульев — кафе-хинкальная",
  description: "Меню, самовывоз и заказы кафе-хинкальной «12 стульев».",
  manifest: "/manifest.webmanifest",
  applicationName: "12 стульев",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "12 стульев",
  },
  icons: {
    icon: "/icons/twelve-chairs-icon.png",
    apple: "/icons/twelve-chairs-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0e0c",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
