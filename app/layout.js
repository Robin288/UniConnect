import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "UniConnect",
  description: "University-focused networking with AI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <Navbar />

        {/* ✅ Full width layout + wide container for 1920x1080 */}
        <main className="w-full px-6 lg:px-10 2xl:px-16 py-8">
          <div className="max-w-[1600px] mx-auto">{children}</div>
        </main>
      </body>
    </html>
  );
}
