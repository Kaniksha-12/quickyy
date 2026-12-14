import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import SignInFinisher from "@/components/SignInFinisher";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK"],
});

export const metadata: Metadata = {
  title: "quickyy - phone help for parents",
  description:
    "Step-by-step phone guidance for older adults, in their own language.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <SignInFinisher />
        {children}
      </body>
    </html>
  );
}
