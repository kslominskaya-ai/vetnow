import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vetnow — учебная версия срочной записи",
  description: "Демонстрация записи в ветеринарную клинику без отправки данных.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
