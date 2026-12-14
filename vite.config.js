import fs from "node:fs";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "copy-img-dir",
      closeBundle() {
        if (fs.existsSync("img")) {
          fs.cpSync("img", "dist/img", { recursive: true });
        }
      },
    },
  ],
});
