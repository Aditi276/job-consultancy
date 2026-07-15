import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // During local development, the React dev server (port 5173) forwards
    // any request starting with /api to the Express backend (port 5000).
    // This lets you run "npm run dev" here and "npm run dev" in /backend
    // at the same time, without CORS headaches.
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
