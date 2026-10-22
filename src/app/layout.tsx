import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header, Footer } from "@/components/shell";
import "./event.css";

const sans = localFont({
  src: [
    {
      path: "../../fonts/general-sans-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/general-sans-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/general-sans-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});
export const metadata: Metadata = {
  title: {
    default: "Beyond the Kernel — An Operating Systems Activity",
    template: "%s | Beyond the Kernel",
  },
  description:
    "Build your team. Explore twelve topics in memory, storage and security. Claim your part of the operating system.",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={sans.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
