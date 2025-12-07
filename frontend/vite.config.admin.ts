import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Vite config for Admin Portal
export default defineConfig(({ mode }) => ({
  root: ".",
  cacheDir: "node_modules/.vite-admin",
  server: {
    host: "::",
    port: 5174,
    strictPort: true,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    {
      name: "serve-admin-html",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url || '';
          // Serve admin.html for root and any non-asset requests
          if (url === '/' || 
              (!url.startsWith('/@') && 
               !url.startsWith('/src/') && 
               !url.startsWith('/node_modules/') &&
               !url.includes('.'))) {
            req.url = '/admin.html';
          }
          next();
        });
      },
    },
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist-admin",
    rollupOptions: {
      input: path.resolve(__dirname, "admin.html"),
    },
  },
}));

