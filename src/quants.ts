/**
 * Bits par poids (bpw) des formats GGUF de llama.cpp.
 *
 * Deux sortes de valeurs, chacune avec sa source :
 *
 * 1. Formats « purs » : calculés à partir de la taille des blocs déclarée
 *    dans ggml/src/ggml-common.h (static_assert sur sizeof(block_xxx)).
 *    Source : https://github.com/ggml-org/llama.cpp/blob/8ebee8b13e59826b2285b7bafb5c7c6f91a1d38c/ggml/src/ggml-common.h
 *
 * 2. Formats « mixtes » (_K_S, _K_M) : llama-quantize met certains tenseurs
 *    dans un format plus précis, donc le bpw réel est mesuré, pas calculé.
 *    Valeurs mesurées sur Llama-3.1-8B, tableau officiel de tools/quantize/README.md.
 *    Source : https://github.com/ggml-org/llama.cpp/blob/8ebee8b13e59826b2285b7bafb5c7c6f91a1d38c/tools/quantize/README.md
 */

const QK_K = 256; // #define QK_K 256 (taille d'un super-bloc)
const K_SCALE_SIZE = 12; // #define K_SCALE_SIZE 12
const HALF = 2; // sizeof(ggml_half) : un float16 = 2 octets

/** Octets par bloc, recopiés des static_assert de ggml-common.h. */
export const BLOCKS = {
  // sizeof(block_q4_0) == sizeof(ggml_half) + QK4_0 / 2, avec QK4_0 = 32
  Q4_0: { bytes: HALF + 32 / 2, weights: 32 },
  // sizeof(block_q8_0) == sizeof(ggml_half) + QK8_0, avec QK8_0 = 32
  Q8_0: { bytes: HALF + 32, weights: 32 },
  // sizeof(block_q4_K) == 2*sizeof(ggml_half) + K_SCALE_SIZE + QK_K/2
  Q4_K: { bytes: 2 * HALF + K_SCALE_SIZE + QK_K / 2, weights: QK_K },
  // sizeof(block_q5_K) == 2*sizeof(ggml_half) + K_SCALE_SIZE + QK_K/2 + QK_K/8
  Q5_K: { bytes: 2 * HALF + K_SCALE_SIZE + QK_K / 2 + QK_K / 8, weights: QK_K },
  // sizeof(block_q6_K) == sizeof(ggml_half) + QK_K / 16 + 3*QK_K/4
  Q6_K: { bytes: HALF + QK_K / 16 + (3 * QK_K) / 4, weights: QK_K },
} as const;

export function bpwFromBlock(b: { bytes: number; weights: number }): number {
  return (b.bytes * 8) / b.weights;
}

/** bpw utilisés par le calculateur. */
export const BPW: Record<string, number> = {
  F16: 16,
  BF16: 16,
  Q8_0: bpwFromBlock(BLOCKS.Q8_0), // 8.5
  Q6_K: bpwFromBlock(BLOCKS.Q6_K), // 6.5625
  // Mixtes : mesurés (tools/quantize/README.md, Llama-3.1-8B)
  Q5_K_M: 5.7036,
  Q4_K_M: 4.8944,
  Q4_K_S: 4.6672,
  Q3_K_M: 3.996,
  Q4_0: bpwFromBlock(BLOCKS.Q4_0), // 4.5
};

/**
 * Type du cache KV. llama.cpp stocke K et V en f16 par défaut ;
 * Ollama : OLLAMA_KV_CACHE_TYPE = f16 (défaut), q8_0 ou q4_0.
 * Source : https://github.com/ollama/ollama/blob/5823000cfc7ce4f4d30b291503eeedd0441a9510/docs/faq.mdx
 */
export const KV_BITS: Record<"f16" | "q8_0" | "q4_0", number> = {
  f16: 16,
  q8_0: bpwFromBlock(BLOCKS.Q8_0), // 8.5 : bloc de 32 valeurs = 34 octets
  q4_0: bpwFromBlock(BLOCKS.Q4_0), // 4.5 : bloc de 32 valeurs = 18 octets
};
