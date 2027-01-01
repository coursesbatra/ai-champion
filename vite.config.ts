import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    // Shiki ships big grammar files for some languages. They are separate chunks that
    // only download when a code block in that language is shown.
    chunkSizeWarningLimit: 1000,
  },
});
