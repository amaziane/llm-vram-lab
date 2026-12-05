import { BPW, KV_BITS } from "./quants.js";
import type { ModelSpec } from "./models.js";

export const GiB = 1024 ** 3;
export const MiB = 1024 ** 2;

/** Taille des poids : nombre de paramètres × bits par poids ÷ 8. */
export function weightsBytes(params: number, quant: keyof typeof BPW | string): number {
  const bpw = BPW[quant];
  if (bpw === undefined) throw new Error(`Quantification inconnue : ${quant}`);
  return (params * bpw) / 8;
}

/**
 * Cache KV, même formule que llama.cpp (src/llama-kv-cache.cpp) :
 * pour chaque couche, un tenseur K de n_embd_k_gqa × kv_size et un tenseur V
 * de n_embd_v_gqa × kv_size, avec n_embd_k_gqa = head_dim × n_head_kv
 * (src/llama-hparams.cpp).
 * https://github.com/ggml-org/llama.cpp/blob/8ebee8b13e59826b2285b7bafb5c7c6f91a1d38c/src/llama-kv-cache.cpp#L209-L234
 */
export function kvCacheBytes(
  m: Pick<ModelSpec, "layers" | "kvHeads" | "headDim">,
  context: number,
  kvType: keyof typeof KV_BITS = "f16",
  parallel = 1,
): number {
  const nEmbdGqa = m.headDim * m.kvHeads;
  const perLayer = 2 /* K + V */ * nEmbdGqa * context * parallel * (KV_BITS[kvType] / 8);
  return m.layers * perLayer;
}

export interface Estimate {
  weights: number;
  kvCache: number;
  overhead: number;
  total: number;
}

/**
 * overheadBytes : buffers de calcul + contexte CUDA. Aucune formule fermée :
 * c'est une marge à mesurer sur sa machine (llama.cpp l'affiche dans ses logs
 * sous « compute buffer size »). 1 Gio par défaut, réglable.
 */
export function estimate(
  m: ModelSpec,
  opts: { quant: string; context: number; kvType?: keyof typeof KV_BITS; parallel?: number; overheadBytes?: number },
): Estimate {
  const weights = weightsBytes(m.params, opts.quant);
  const kvCache = kvCacheBytes(m, opts.context, opts.kvType ?? "f16", opts.parallel ?? 1);
  const overhead = opts.overheadBytes ?? 1 * GiB;
  return { weights, kvCache, overhead, total: weights + kvCache + overhead };
}

export function fits(e: Estimate, memoryBytes: number): boolean {
  return e.total <= memoryBytes;
}

export const toGiB = (b: number) => Math.round((b / GiB) * 100) / 100;
