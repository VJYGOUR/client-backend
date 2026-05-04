import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
      proxy: {
        "/api": {
          target: "http://localhost:8787",
          changeOrigin: true,
        },
      },
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    define: {
      __S3_ACCESS_KEY_ID__: JSON.stringify(env.S3_ACCESS_KEY_ID ?? ""),
      __S3_SECRET_ACCESS_KEY__: JSON.stringify(env.S3_SECRET_ACCESS_KEY ?? ""),
      __S3_BUCKET_NAME__: JSON.stringify(env.S3_BUCKET_NAME ?? ""),
      __S3_REGION__: JSON.stringify(env.S3_REGION ?? ""),
      __S3_ENDPOINT__: JSON.stringify(env.S3_ENDPOINT ?? ""),
      __S3_PUBLIC_BASE_URL__: JSON.stringify(env.S3_PUBLIC_BASE_URL ?? ""),
      __S3_FORCE_PATH_STYLE__: JSON.stringify(env.S3_FORCE_PATH_STYLE ?? ""),
    },
  };
});
