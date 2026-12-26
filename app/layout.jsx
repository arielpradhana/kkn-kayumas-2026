import "./globals.css";
import "./handheld.css";
import { Analytics } from "@vercel/analytics/next";

export const metadata = {
  title: "KKN Kolaboratif Kayumas 2026 • Arjasa, Situbondo",
  description: "Kenali 13 anggota Kayumas Crew, tiga program kerja bersama warga, dan dokumentasi harian KKN Desa Kayumas, 14 Juli hingga 18 Agustus 2026.",
  icons: { icon: "/img/crest.webp" }
};

export default function Layout({ children }) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}