import type { Metadata } from "next";
import "@/app/(operational-dashboard)/styles/globals.css";
import { QueryProvider } from "@/app/(operational-dashboard)/components/query-provider";

export const metadata: Metadata = {
  title: { default: "Admin | Nutrina", template: "%s | Nutrina Admin" },
};

// Root layout for the operational-dashboard module (self-contained).
export default function OperationalDashboardLayout({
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
