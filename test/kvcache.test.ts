import { describe, it, expect } from "vitest";
import { kvCacheBytes, MiB, GiB } from "../src/vram.js";
import { MODELS } from "../src/models.js";

const llama8b = MODELS["llama-3.1-8b"];

describe("cache KV (formule de src/llama-kv-cache.cpp)", () => {
  it("Llama-3.1-8B, 8 192 tokens, f16 = 1 024 Mio pile", () => {
    // 32 couches × 2 (K+V) × (128 × 8) × 8 192 tokens × 2 octets
    expect(kvCacheBytes(llama8b, 8192, "f16")).toBe(1024 * MiB);
  });

  it("croît linéairement avec le contexte : ×16 tokens = ×16 mémoire", () => {
    const a = kvCacheBytes(llama8b, 8192);
    const b = kvCacheBytes(llama8b, 131_072);
    expect(b / a).toBe(16);
    expect(b).toBe(16 * GiB);
  });

  it("q8_0 = 544 Mio au lieu de 1 024 Mio (blocs de 34 octets pour 32 valeurs)", () => {
    expect(kvCacheBytes(llama8b, 8192, "q8_0")).toBe(544 * MiB);
  });

  it("2 requêtes en parallèle = 2 fois le cache", () => {
    expect(kvCacheBytes(llama8b, 8192, "f16", 2)).toBe(2048 * MiB);
  });

  it("sans GQA (32 têtes KV au lieu de 8), le cache serait 4 fois plus gros", () => {
    const sansGqa = { ...llama8b, kvHeads: 32 };
    expect(kvCacheBytes(sansGqa, 8192) / kvCacheBytes(llama8b, 8192)).toBe(4);
  });
});
