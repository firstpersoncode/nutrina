import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/app/(delivery-dashboard)/components/query-provider";

export const metadata: Metadata = {
  title: { default: "Courier | Nutrina", template: "%s | Nutrina Courier" },
};

// Root layout for the delivery-dashboard module (self-contained).
export default function DeliveryDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
