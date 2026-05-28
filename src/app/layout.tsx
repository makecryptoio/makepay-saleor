import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "MakePay Saleor App",
  description: "Saleor payment app scaffold for MakePay checkout.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
