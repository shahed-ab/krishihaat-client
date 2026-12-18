import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { DevRoleSwitcher } from "@/components/DevRoleSwitcher";
import { MainLayout } from "@/components/MainLayout";
import { SessionProvider } from "@/hooks/useSession";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KrishiHaat",
  description: "Farm-to-home harvest pre-order platform",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SessionProvider>
          <MainLayout>{children}</MainLayout>
          <DevRoleSwitcher />
          <Toaster richColors />
        </SessionProvider>
      </body>
    </html>
  );
}
