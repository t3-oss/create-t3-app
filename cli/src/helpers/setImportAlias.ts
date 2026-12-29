import fs from "fs";
import path from "path";

export const setImportAlias = (projectDir: string, importAlias: string) => {
  const normalizedImportAlias = importAlias
    .replace(/\*/g, "") // remove any wildcards (~/* -> ~/)
    .replace(/[^/]$/, "$&/"); // ensure trailing slash (@ -> @/)

  // Only the root configs and source files contain aliases. Reading assets
  // such as public/favicon.ico as UTF-8 and writing them back corrupts them.
  function updateAliases(dir: string) {
    const atRoot = dir === projectDir;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const filePath = path.join(dir, entry.name);
      if (entry.isDirectory() && (!atRoot || entry.name === "src")) {
        updateAliases(filePath);
        continue;
      }

      const isTarget = atRoot
        ? entry.name === "tsconfig.json" || entry.name === "drizzle.config.ts"
        : /\.[jt]sx?$/.test(entry.name);
      if (!entry.isFile() || !isTarget) continue;

      const data = fs.readFileSync(filePath, "utf8");
      if (data.includes("~/")) {
        fs.writeFileSync(
          filePath,
          data.replaceAll("~/", normalizedImportAlias)
        );
      }
    }
  }

  updateAliases(projectDir);
};
