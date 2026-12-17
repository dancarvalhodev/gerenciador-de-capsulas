import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // O site mora numa subpasta do github.io, não na raiz do domínio.
  base: "/gerenciador-de-capsulas/",
  plugins: [react()],
  // Porta fixa: a chave do Firebase só aceita os endereços cadastrados no Google Cloud.
  server: { port: 5173, strictPort: true },
});
