import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const bmkgHeaders = {
  Origin: "https://cuaca.bmkg.go.id",
  Referer: "https://cuaca.bmkg.go.id/",
  "Sec-Fetch-Site": "same-origin",
  "Sec-Fetch-Mode": "cors",
  "Sec-Fetch-Dest": "empty",
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const geoBase = env.VITE_BMKG_GEO_BASE || "https://cuaca.bmkg.go.id";
  const apiBase = env.VITE_BMKG_API_BASE || "https://api.bmkg.go.id";

  return {
    plugins: [react()],
    server: {
      host: true,
      port: 5173,
      proxy: {
        "/bmkg-geo": {
          target: geoBase,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/bmkg-geo/, ""),
          headers: bmkgHeaders,
        },
        "/bmkg-api": {
          target: apiBase,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/bmkg-api/, ""),
          headers: bmkgHeaders,
        },
      },
    },
  };
});
