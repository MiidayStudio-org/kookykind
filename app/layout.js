import "./globals.css";
import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata = {
  title: "KOOKY + KIND | Artisanal Hearth Bakehouse",
  description:
    "Cookies that refuse to follow the recipe. Baked in small batches with molten Belgian chocolate cores and zero artificial junk.",
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${syne.variable}`} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="bg-[#FAF8F5] text-[#141414] font-sans antialiased selection:bg-[#6B1214] selection:text-white"
      >
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
