import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageContext";
import "./globals.css";

const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
  display: "swap",
});

const clashDisplay = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash-display",
  weight: "200 700",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kreanata — Production House & Creative Visual Studio",
  description:
    "Kreanata adalah production house dan creative studio berbasis di Jakarta yang siap melayani seluruh wilayah Jabodetabek. Menghadirkan dokumentasi acara, fotografi komersial, produksi video sinematik, desain identitas visual, dan pengembangan website.",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png' },
      { url: 'https://res.cloudinary.com/xidvgvul/image/upload/w_512,c_limit,f_png/v1798691609/Kreanata_IconPlus_Yellow_Transparent.webp' },
    ],
    apple: [
      { url: '/apple-icon.png', type: 'image/png' },
      { url: 'https://res.cloudinary.com/xidvgvul/image/upload/w_180,c_limit,f_png/v1798691609/Kreanata_IconPlus_Yellow_Transparent.webp' },
    ],
  },
  keywords: [
    "Production House",
    "Creative Studio",
    "Event Documentation",
    "Dokumentasi Acara",
    "Commercial Photography",
    "Cinematic Video",
    "Web Development",
    "Kreanata",
    "Jakarta",
    "Jabodetabek",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${satoshi.variable} ${clashDisplay.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-white text-zinc-950 flex flex-col font-sans selection:bg-[#ffe600] selection:text-black">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
