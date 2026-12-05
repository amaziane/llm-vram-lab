/**
 * Paramètres d'architecture recopiés des config.json officiels sur Hugging Face,
 * et nombre exact de paramètres lu dans l'API Hugging Face (safetensors.total).
 */
export interface ModelSpec {
  id: string;
  params: number; // nombre total de poids
  layers: number; // num_hidden_layers
  kvHeads: number; // num_key_value_heads
  headDim: number; // head_dim, ou hidden_size / num_attention_heads s'il est absent
  maxContext: number; // max_position_embeddings
  sources: string[];
}

export const MODELS: Record<string, ModelSpec> = {
  "llama-3.1-8b": {
    id: "Meta-Llama-3.1-8B-Instruct",
    params: 8_030_261_248,
    layers: 32,
    kvHeads: 8,
    headDim: 128,
    maxContext: 131_072,
    sources: [
      "https://huggingface.co/unsloth/Meta-Llama-3.1-8B-Instruct/blob/main/config.json",
      "https://huggingface.co/api/models/unsloth/Meta-Llama-3.1-8B-Instruct",
    ],
  },
  "qwen2.5-32b": {
    id: "Qwen2.5-32B-Instruct",
    params: 32_763_876_352,
    layers: 64,
    kvHeads: 8,
    headDim: 5120 / 40, // pas de head_dim dans le fichier : hidden_size 5120 / 40 têtes = 128
    maxContext: 32_768,
    sources: [
      "https://huggingface.co/Qwen/Qwen2.5-32B-Instruct/blob/main/config.json",
      "https://huggingface.co/api/models/Qwen/Qwen2.5-32B-Instruct",
    ],
  },
  "llama-3.3-70b": {
    id: "Llama-3.3-70B-Instruct",
    params: 70_553_706_496,
    layers: 80,
    kvHeads: 8,
    headDim: 128,
    maxContext: 131_072,
    sources: [
      "https://huggingface.co/unsloth/Llama-3.3-70B-Instruct/blob/main/config.json",
      "https://huggingface.co/api/models/unsloth/Llama-3.3-70B-Instruct",
    ],
  },
};

/** Mémoire utilisable, en octets. */
export const HARDWARE = {
  // 24 Go GDDR6X : https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/
  "RTX 4090": 24 * 1024 ** 3,
  // 128 Go LPDDR5x unifiée, partagée CPU/GPU : https://docs.nvidia.com/dgx/dgx-spark/hardware.html
  "GB10 (DGX Spark)": 128 * 1024 ** 3,
} as const;
