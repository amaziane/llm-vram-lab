import { describe, it, expect } from "vitest";
import { BLOCKS, bpwFromBlock, BPW, KV_BITS } from "../src/quants.js";

// Les commentaires de ggml-common.h annoncent ces valeurs ; on les recalcule
// depuis la taille des blocs pour vérifier qu'on a bien lu le code source.
describe("bits par poids déduits des blocs de ggml-common.h", () => {
  it("Q4_0 : 18 octets pour 32 poids = 4,5 bpw", () => {
    expect(BLOCKS.Q4_0.bytes).toBe(18);
    expect(bpwFromBlock(BLOCKS.Q4_0)).toBe(4.5);
  });
  it("Q8_0 : 34 octets pour 32 poids = 8,5 bpw", () => {
    expect(BLOCKS.Q8_0.bytes).toBe(34);
    expect(bpwFromBlock(BLOCKS.Q8_0)).toBe(8.5);
  });
  it("Q4_K : 144 octets pour 256 poids = 4,5 bpw", () => {
    expect(BLOCKS.Q4_K.bytes).toBe(144);
    expect(bpwFromBlock(BLOCKS.Q4_K)).toBe(4.5);
  });
  it("Q5_K : 176 octets = 5,5 bpw (« Effectively 5.5 bits per weight »)", () => {
    expect(bpwFromBlock(BLOCKS.Q5_K)).toBe(5.5);
  });
  it("Q6_K : 210 octets = 6,5625 bpw (« Effectively 6.5625 bits per weight »)", () => {
    expect(BLOCKS.Q6_K.bytes).toBe(210);
    expect(bpwFromBlock(BLOCKS.Q6_K)).toBe(6.5625);
  });
  it("le mélange Q4_K_M pèse plus que le Q4_K pur", () => {
    expect(BPW.Q4_K_M).toBeGreaterThan(bpwFromBlock(BLOCKS.Q4_K));
  });
  it("cache KV q8_0 ≈ moitié de f16, q4_0 ≈ quart (FAQ Ollama)", () => {
    expect(KV_BITS.q8_0 / KV_BITS.f16).toBeCloseTo(0.53, 2);
    expect(KV_BITS.q4_0 / KV_BITS.f16).toBeCloseTo(0.28, 2);
  });
});
