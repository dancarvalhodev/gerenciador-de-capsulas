import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // O site mora numa subpasta do github.io, não na raiz do domínio.
  base: "/gerenciador-de-capsulas/",
  plugins: [
    react(),
    // PWA: gera no build o manifest (nome, ícones, cores) e o service worker, que guarda os
    // arquivos do site no aparelho para o app abrir sem internet.
    VitePWA({
      registerType: "autoUpdate", // versão nova do site é instalada sozinha na próxima abertura
      injectRegister: "script", // o plugin põe no HTML um <script src> que liga o service worker
      // O que o service worker guarda no aparelho. O padrão é só js, css e html: as fontes
      // e os ícones entram aqui para o app ficar igual sem internet.
      workbox: { globPatterns: ["**/*.{js,css,html,woff2,svg,png}"] },
      manifest: {
        name: "Minhas Cápsulas",
        short_name: "Cápsulas",
        description: "Como preparar cada cápsula Dolce Gusto e quantas ainda tem em estoque.",
        lang: "pt-BR",
        theme_color: "#fff6dc",
        background_color: "#fff6dc",
        display: "standalone",
        start_url: "/gerenciador-de-capsulas/",
        scope: "/gerenciador-de-capsulas/",
        icons: [
          { src: "icones/icone-192.png", sizes: "192x192", type: "image/png" },
          { src: "icones/icone-512.png", sizes: "512x512", type: "image/png" },
          // O desenho já tem margem: o Android pode recortá-lo em círculo sem cortar o "C".
          { src: "icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
  // Porta fixa: a chave do Firebase só aceita os endereços cadastrados no Google Cloud.
  server: { port: 5173, strictPort: true },
});
