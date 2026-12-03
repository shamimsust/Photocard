import type { Metadata } from "next";
import "./globals.css";
import { Navbar, Footer } from "@/components/Shell";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "Photocard Maker — নিউজ ফটো কার্ড জেনারেটর",
  description: "নিউজ লিংক দিন, ৫ সেকেন্ডে ফটো কার্ড। বাংলা নিউজ পেজ ও পোর্টালের জন্য।",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;600;700&family=Noto+Serif+Bengali:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
        <style>{`@font-face{font-family:"Kalpurush";src:local("Kalpurush"),url("/fonts/Kalpurush.ttf") format("truetype");font-display:swap}`}</style>
      </head>
      <body className="font-bn">
        <Navbar />
        <main>{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
