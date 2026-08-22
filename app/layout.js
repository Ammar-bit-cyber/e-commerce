import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavbarWithAuth from "./components/NavbarWithAuth";
import Footer from "./components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Luma Store",
  description: "A modern e-commerce experience with a clean white design.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <NavbarWithAuth>
          <main className="flex-1">{children}</main>
        </NavbarWithAuth>
        <Footer />
      </body>
    </html>
  );
}
