import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  server: {
    host: "0.0.0.0",
    port: 8088,
  },
  preview: {
    host: "0.0.0.0",
    port: 8088,
  },
  build: {
    chunkSizeWarningLimit: 1200,
  },
});
