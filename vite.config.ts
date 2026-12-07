import { defineConfig } from "vite";

export default defineConfig({
  base: "/",
  server: {
    port: 3000,
    host: true
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          leaflet: ["leaflet"],
          gsap: ["gsap"],
          howler: ["howler"],
          firebase: ["firebase/app", "firebase/auth", "firebase/firestore"]
        }
      }
    }
  }
});
