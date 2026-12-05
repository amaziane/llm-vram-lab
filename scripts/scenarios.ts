// Génère results/scenarios.md : tous les chiffres cités dans l'article.
import { writeFileSync } from "node:fs";
import { estimate, fits, toGiB, weightsBytes, kvCacheBytes, GiB } from "../src/vram.js";
import { MODELS, HARDWARE } from "../src/models.js";

const lines: string[] = [];
const out = (s = "") => lines.push(s);

out("# Résultats générés par `npm run scenarios`\n");
out("## 1. Poids : calcul vs fichiers GGUF réels\n");
out("| Modèle | Quant | Calcul (octets) | Fichier réel (octets) | Écart |");
out("|---|---|---:|---:|---:|");
const real: [string, string, number][] = [
  ["qwen2.5-32b", "Q4_K_M", 19_851_336_576],
  ["qwen2.5-32b", "Q6_K", 26_886_155_136],
  ["qwen2.5-32b", "Q8_0", 34_820_885_376],
  ["llama-3.3-70b", "Q4_K_M", 42_520_398_816],
];
for (const [m, q, r] of real) {
  const c = weightsBytes(MODELS[m].params, q);
  out(`| ${MODELS[m].id} | ${q} | ${Math.round(c).toLocaleString("fr-FR")} | ${r.toLocaleString("fr-FR")} | ${(((c - r) / r) * 100).toFixed(2)} % |`);
}

out("\n## 2. Cache KV de Llama-3.1-8B selon le contexte\n");
out("| Contexte | f16 (Gio) | q8_0 (Gio) | q4_0 (Gio) |");
out("|---:|---:|---:|---:|");
for (const ctx of [4096, 8192, 32_768, 131_072]) {
  const m = MODELS["llama-3.1-8b"];
  out(`| ${ctx.toLocaleString("fr-FR")} | ${toGiB(kvCacheBytes(m, ctx, "f16"))} | ${toGiB(kvCacheBytes(m, ctx, "q8_0"))} | ${toGiB(kvCacheBytes(m, ctx, "q4_0"))} |`);
}

out("\n## 3. Scénarios complets (marge de calcul : 1 Gio ; ⚠️ = moins de 1 Gio de reste)\n");
out("| Scénario | Poids | Cache KV | Marge | Total (Gio) | RTX 4090 (24) | GB10 (128) |");
out("|---|---:|---:|---:|---:|:-:|:-:|");
const cases: [string, string, number, "f16" | "q8_0", number][] = [
  ["llama-3.1-8b", "Q4_K_M", 8192, "f16", 1],
  ["llama-3.1-8b", "Q8_0", 131_072, "f16", 1],
  ["llama-3.1-8b", "Q8_0", 131_072, "q8_0", 1],
  ["qwen2.5-32b", "Q4_K_M", 8192, "f16", 1],
  ["qwen2.5-32b", "Q4_K_M", 16_384, "f16", 1],
  ["qwen2.5-32b", "Q4_K_M", 16_384, "q8_0", 1],
  ["qwen2.5-32b", "Q4_K_M", 32_768, "f16", 1],
  ["qwen2.5-32b", "Q4_K_M", 32_768, "q8_0", 1],
  ["llama-3.3-70b", "Q4_K_M", 8192, "f16", 1],
  ["llama-3.3-70b", "Q4_K_M", 131_072, "f16", 1],
  ["llama-3.3-70b", "Q4_K_M", 32_768, "f16", 4],
  ["llama-3.3-70b", "Q8_0", 32_768, "f16", 1],
];
for (const [m, q, ctx, kv, par] of cases) {
  const e = estimate(MODELS[m], { quant: q, context: ctx, kvType: kv, parallel: par });
  const ok = (h: number) => (!fits(e, h) ? "❌" : h - e.total < GiB ? "⚠️ trop juste" : "✅");
  out(`| ${MODELS[m].id} ${q}, ${ctx / 1024}k, KV ${kv}${par > 1 ? `, ×${par} req.` : ""} | ${toGiB(e.weights)} | ${toGiB(e.kvCache)} | ${toGiB(e.overhead)} | **${toGiB(e.total)}** | ${ok(HARDWARE["RTX 4090"])} | ${ok(HARDWARE["GB10 (DGX Spark)"])} |`);
}

writeFileSync("results/scenarios.md", lines.join("\n") + "\n");
console.log(lines.join("\n"));

