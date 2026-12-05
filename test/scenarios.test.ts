import { describe, it, expect } from "vitest";
import { estimate, fits, toGiB } from "../src/vram.js";
import { MODELS, HARDWARE } from "../src/models.js";

// Les cas chiffrés de l'article. Marge de calcul (overhead) : 1 Gio par défaut.
describe("scénarios de l'article", () => {
  it("Llama-3.1-8B Q4_K_M, 8k tokens : tient sur une RTX 4090", () => {
    const e = estimate(MODELS["llama-3.1-8b"], { quant: "Q4_K_M", context: 8192 });
    expect(toGiB(e.total)).toBeCloseTo(6.58, 1);
    expect(fits(e, HARDWARE["RTX 4090"])).toBe(true);
  });

  it("Qwen2.5-32B Q4_K_M, 32k tokens f16 : déborde de la RTX 4090", () => {
    const e = estimate(MODELS["qwen2.5-32b"], { quant: "Q4_K_M", context: 32_768 });
    expect(fits(e, HARDWARE["RTX 4090"])).toBe(false);
  });

  it("…mais tient avec 8k tokens", () => {
    const e = estimate(MODELS["qwen2.5-32b"], { quant: "Q4_K_M", context: 8192 });
    expect(fits(e, HARDWARE["RTX 4090"])).toBe(true);
  });

  it("…et à 16k tokens avec un cache q8_0 : 21,79 Gio", () => {
    const e = estimate(MODELS["qwen2.5-32b"], { quant: "Q4_K_M", context: 16_384, kvType: "q8_0" });
    expect(toGiB(e.total)).toBeCloseTo(21.79, 2);
    expect(fits(e, HARDWARE["RTX 4090"])).toBe(true);
  });

  it("Llama-3.3-70B Q4_K_M, 128k tokens f16 : tient dans les 128 Go du GB10", () => {
    const e = estimate(MODELS["llama-3.3-70b"], { quant: "Q4_K_M", context: 131_072 });
    expect(fits(e, HARDWARE["GB10 (DGX Spark)"])).toBe(true);
  });

  it("Llama-3.3-70B : 4 utilisateurs × 32k tokens tiennent aussi sur le GB10", () => {
    const e = estimate(MODELS["llama-3.3-70b"], { quant: "Q4_K_M", context: 32_768, parallel: 4 });
    expect(fits(e, HARDWARE["GB10 (DGX Spark)"])).toBe(true);
  });
});
