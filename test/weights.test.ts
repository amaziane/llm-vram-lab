import { describe, it, expect } from "vitest";
import { weightsBytes, GiB } from "../src/vram.js";
import { MODELS } from "../src/models.js";

/** Écart relatif entre le calcul et la vraie taille. */
const gap = (calc: number, real: number) => Math.abs(calc - real) / real;

describe("taille des poids : calcul comparé aux vrais fichiers", () => {
  // Tableau de tools/quantize/README.md (llama.cpp, Llama-3.1-8B), en Gio
  it.each([
    ["Q4_K_M", 4.58],
    ["Q5_K_M", 5.33],
    ["Q6_K", 6.14],
    ["Q8_0", 7.95],
  ])("Llama-3.1-8B %s ≈ %f Gio (README llama.cpp)", (quant, gib) => {
    const calc = weightsBytes(MODELS["llama-3.1-8b"].params, quant as string) / GiB;
    expect(Math.abs(calc - (gib as number))).toBeLessThan(0.01);
  });

  // Tailles exactes en octets lues dans l'API Hugging Face (dépôts bartowski)
  // https://huggingface.co/api/models/bartowski/Qwen2.5-32B-Instruct-GGUF/tree/main
  it.each([
    ["Q4_K_M", 19_851_336_576],
    ["Q6_K", 26_886_155_136],
    ["Q8_0", 34_820_885_376],
  ])("Qwen2.5-32B %s : écart < 3 % avec le fichier GGUF réel", (quant, real) => {
    const calc = weightsBytes(MODELS["qwen2.5-32b"].params, quant as string);
    expect(gap(calc, real as number)).toBeLessThan(0.03);
  });

  // https://huggingface.co/api/models/bartowski/Llama-3.3-70B-Instruct-GGUF/tree/main
  it("Llama-3.3-70B Q4_K_M : écart < 3 % avec le fichier GGUF réel", () => {
    const calc = weightsBytes(MODELS["llama-3.3-70b"].params, "Q4_K_M");
    expect(gap(calc, 42_520_398_816)).toBeLessThan(0.03);
  });
});
