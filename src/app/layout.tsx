import type { Metadata, Viewport } from "next";
import "./globals.css";
import { figtreeLatin, figtreeLatinExt } from "./fontes";
import { ProvedorDados } from "@/components/dados/provedor-dados";
import { Toaster } from "@/components/ui/sonner";
import { MARCA } from "@/domain/marca";

export const metadata: Metadata = {
  title: `${MARCA}: adoção em rede`,
  description: "Animais para adoção de várias ONGs e protetores independentes em uma única vitrine.",
  icons: { icon: { url: "/icone.svg", type: "image/svg+xml" } },
};

export const viewport: Viewport = { themeColor: "#14213d" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${figtreeLatin.className} ${figtreeLatinExt.className}`}>
      <body>
        <ProvedorDados>{children}</ProvedorDados>
        <Toaster />
      </body>
    </html>
  );
}
