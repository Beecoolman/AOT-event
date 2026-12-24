// Production entry (pnpm start). `next start` exits with 143 when it is asked to stop, and Railway
// reports that as a crash on every redeploy. A requested stop exits 0 here; a real crash keeps its code.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const server = spawn(process.execPath, [next, "start", ...process.argv.slice(2)], { stdio: "inherit" });

let stopping = false;
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    stopping = true;
    server.kill(signal);
  });
}
server.on("exit", (code) => process.exit(stopping ? 0 : (code ?? 1)));
