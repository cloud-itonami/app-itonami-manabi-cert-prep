// The web edition's tests. tauri/ and osdk/ have their own runners (`node --test`),
// so their test files are not collected here.
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: { exclude: [...configDefaults.exclude, "tauri/**", "osdk/**"] },
});
