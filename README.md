# llm-vram-lab

Calculer la mémoire (VRAM) nécessaire pour faire tourner un LLM en local, avec des formules tirées du code source de llama.cpp et vérifiées sur de vrais fichiers GGUF.

Article : « Combien de VRAM pour un LLM en local ? » sur cleancodecraft.com.

```bash
npm install
npm test            # 26 tests
npm run scenarios   # régénère results/scenarios.md
```

## Sources

- Taille des blocs de quantification : [ggml-common.h](https://github.com/ggml-org/llama.cpp/blob/8ebee8b13e59826b2285b7bafb5c7c6f91a1d38c/ggml/src/ggml-common.h)
- bpw mesurés des formats mixtes : [tools/quantize/README.md](https://github.com/ggml-org/llama.cpp/blob/8ebee8b13e59826b2285b7bafb5c7c6f91a1d38c/tools/quantize/README.md)
- Allocation du cache KV : [src/llama-kv-cache.cpp](https://github.com/ggml-org/llama.cpp/blob/8ebee8b13e59826b2285b7bafb5c7c6f91a1d38c/src/llama-kv-cache.cpp#L209-L234), [src/llama-hparams.cpp](https://github.com/ggml-org/llama.cpp/blob/8ebee8b13e59826b2285b7bafb5c7c6f91a1d38c/src/llama-hparams.cpp#L156-L160)
- Cache KV quantifié dans Ollama : [docs/faq.mdx](https://github.com/ollama/ollama/blob/5823000cfc7ce4f4d30b291503eeedd0441a9510/docs/faq.mdx)
- Architectures : config.json sur Hugging Face (liens dans `src/models.ts`)
- Tailles réelles des GGUF : API Hugging Face, dépôts bartowski (liens dans `test/weights.test.ts`)

Licence MIT.
