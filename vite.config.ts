import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    /** Bind all addresses so `localhost` (IPv4/IPv6) can reach the dev server */
    host: true,
  },
});
