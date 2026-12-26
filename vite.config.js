import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import vision from "./api/vision.js";

// Runs the serverless function locally, so `npm run dev` behaves like the deployed site.
const localApi = () => {
  const mount = ({ middlewares }) => {
    middlewares.use("/api/vision", async (req, res) => {
      const parts = [];
      let size = 0;
      for await (const part of req) {
        size += part.length;
        if (size > 4_000_000) { res.statusCode = 413; return res.end(); }
        parts.push(part);
      }
      try { req.body = JSON.parse(Buffer.concat(parts).toString() || "{}"); } catch { req.body = {}; }
      await vision(req, res);
    });
  };
  return { name: "local-api", configureServer: mount, configurePreviewServer: mount };
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ["GEMINI_", "VITE_"]);
  for (const key of ["GEMINI_API_KEY", "GEMINI_MODEL"]) if (env[key]) process.env[key] = env[key];
  const file = (path) => fileURLToPath(new URL(path, import.meta.url));
  const demo = env.VITE_DATA_MODE !== "firebase";
  return {
    base: env.VITE_PREVIEW ? "./" : "/",
    ...(env.VITE_PREVIEW ? { build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 5000, rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: "app.js", assetFileNames: "[name][extname]" } } } } : {}),
    plugins: [react(), tailwindcss(), localApi()],
    resolve: { alias: demo ? { "firebase/firestore": file("./src/demo/firestore.js"), "firebase/auth": file("./src/demo/auth.js") } : {} },
  };
});
