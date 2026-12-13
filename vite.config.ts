import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // "prompt": a nova versão fica em espera até a aplicação liberar.
      registerType: "prompt",
      injectRegister: false,
      manifest: {
        name: "Dominó ao vivo",
        short_name: "Dominó",
        description: "Registro das jogadas de uma partida de dominó pela câmera.",
        lang: "pt-BR",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#10261d",
        theme_color: "#10261d",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{html,js,mjs,css,png,svg,wasm,onnx,json,webmanifest}"],
        // Os arquivos WebAssembly e o modelo ONNX passam do limite padrão de 2 MiB.
        maximumFileSizeToCacheInBytes: 40 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
