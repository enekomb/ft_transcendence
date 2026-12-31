import { defineConfig } from "vite";

const BASE = "/transcendence/";

export default defineConfig({
  base: BASE,
  build: {
    assetsDir: "build",
    // The 3D engine is large by itself. It goes in its own file, which is downloaded with the first match.
    chunkSizeWarningLimit: 1500,
  },
  server: {
    // In development the API runs on its own: npm start, in the folder "backend".
    proxy: {
      [`${BASE}api`]: {
        target: "http://localhost:3000",
        rewrite: (path) => path.replace(`${BASE}api`, ""),
      },
    },
  },
});
