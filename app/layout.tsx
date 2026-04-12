import type { Metadata } from "next";

import { ClerkProvider } from "@clerk/nextjs";
import { ui } from "@clerk/ui";
import { shadcn } from "@clerk/ui/themes";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "CrabOS",
  description: "Your own AI autonomous agnet for email and calender management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider
          ui={ui}
          appearance={{
            theme: shadcn,
          }}
        >
          
          {children}
          <footer className="footer-wrapper">
            <div className="section-heading">
              <p className="text-center text-sm text-muted-foreground">
                &copy; {new Date().getFullYear()} CrabOS. All rights reserved.
              </p>
            </div>
          </footer>
        </ClerkProvider>
      </body>
    </html>
  );
}
