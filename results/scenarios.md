# Résultats générés par `npm run scenarios`

## 1. Poids : calcul vs fichiers GGUF réels

| Modèle | Quant | Calcul (octets) | Fichier réel (octets) | Écart |
|---|---|---:|---:|---:|
| Qwen2.5-32B-Instruct | Q4_K_M | 20 044 939 552 | 19 851 336 576 | 0.98 % |
| Qwen2.5-32B-Instruct | Q6_K | 26 876 617 320 | 26 886 155 136 | -0.04 % |
| Qwen2.5-32B-Instruct | Q8_0 | 34 811 618 624 | 34 820 885 376 | -0.03 % |
| Llama-3.3-70B-Instruct | Q4_K_M | 43 164 757 634 | 42 520 398 816 | 1.52 % |

## 2. Cache KV de Llama-3.1-8B selon le contexte

| Contexte | f16 (Gio) | q8_0 (Gio) | q4_0 (Gio) |
|---:|---:|---:|---:|
| 4 096 | 0.5 | 0.27 | 0.14 |
| 8 192 | 1 | 0.53 | 0.28 |
| 32 768 | 4 | 2.13 | 1.13 |
| 131 072 | 16 | 8.5 | 4.5 |

## 3. Scénarios complets (marge de calcul : 1 Gio ; ⚠️ = moins de 1 Gio de reste)

| Scénario | Poids | Cache KV | Marge | Total (Gio) | RTX 4090 (24) | GB10 (128) |
|---|---:|---:|---:|---:|:-:|:-:|
| Meta-Llama-3.1-8B-Instruct Q4_K_M, 8k, KV f16 | 4.58 | 1 | 1 | **6.58** | ✅ | ✅ |
| Meta-Llama-3.1-8B-Instruct Q8_0, 128k, KV f16 | 7.95 | 16 | 1 | **24.95** | ❌ | ✅ |
| Meta-Llama-3.1-8B-Instruct Q8_0, 128k, KV q8_0 | 7.95 | 8.5 | 1 | **17.45** | ✅ | ✅ |
| Qwen2.5-32B-Instruct Q4_K_M, 8k, KV f16 | 18.67 | 2 | 1 | **21.67** | ✅ | ✅ |
| Qwen2.5-32B-Instruct Q4_K_M, 16k, KV f16 | 18.67 | 4 | 1 | **23.67** | ⚠️ trop juste | ✅ |
| Qwen2.5-32B-Instruct Q4_K_M, 16k, KV q8_0 | 18.67 | 2.13 | 1 | **21.79** | ✅ | ✅ |
| Qwen2.5-32B-Instruct Q4_K_M, 32k, KV f16 | 18.67 | 8 | 1 | **27.67** | ❌ | ✅ |
| Qwen2.5-32B-Instruct Q4_K_M, 32k, KV q8_0 | 18.67 | 4.25 | 1 | **23.92** | ⚠️ trop juste | ✅ |
| Llama-3.3-70B-Instruct Q4_K_M, 8k, KV f16 | 40.2 | 2.5 | 1 | **43.7** | ❌ | ✅ |
| Llama-3.3-70B-Instruct Q4_K_M, 128k, KV f16 | 40.2 | 40 | 1 | **81.2** | ❌ | ✅ |
| Llama-3.3-70B-Instruct Q4_K_M, 32k, KV f16, ×4 req. | 40.2 | 40 | 1 | **81.2** | ❌ | ✅ |
| Llama-3.3-70B-Instruct Q8_0, 32k, KV f16 | 69.82 | 10 | 1 | **80.82** | ❌ | ✅ |
