---
name: comfyui
description: Gerar imagens (e vídeo/áudio com os modelos certos) no ComfyUI local, na RTX 4050, a partir do Claude. Use quando o Thiago pedir para gerar uma imagem, thumbnail, B-roll, fundo, textura, personagem ou quadro com IA local / ComfyUI / Stable Diffusion / SDXL / FLUX, ou para rodar um workflow .json do ComfyUI.
---

# ComfyUI local

- Instalação: `C:\Users\thiag\Projetos\video-tools\ComfyUI` (Python em `.venv`, PyTorch CUDA). Atalho em `Videos\Estudio\05_ferramentas\ComfyUI`.
- Modelos: `ComfyUI\models\checkpoints` (SD1.5/SDXL), `models\loras`, `models\vae`, `models\diffusion_models` + `models\text_encoders` (FLUX, Wan etc.).
- GPU: RTX 4050 Laptop, **6 GB de VRAM**. SDXL a 1024x1024 cabe; FLUX/vídeo só em versões fp8/GGUF e mais lento. O ComfyUI descarrega pedaços do modelo para a RAM sozinho quando falta VRAM.
- Regras do Estúdio valem: para vídeo, roteiro/storyboard aprovado antes de gerar em lote; testes vão em `Estudio\06_testes\comfyui` (padrão do script).

## 1. Subir o servidor (em segundo plano)

```powershell
powershell -ExecutionPolicy Bypass -File C:\Users\thiag\Projetos\video-tools\ComfyUI\iniciar-comfyui.ps1 -SemNavegador
```
Rode com `run_in_background`. Está pronto quando o log mostra `To see the GUI go to: http://127.0.0.1:8188`.
O Thiago pode abrir a interface visual em http://127.0.0.1:8188 (no navegador do app ou no Chrome).

## 2. Usar pelo script (tudo pela API local)

Script: `C:\Users\thiag\.claude\skills\comfyui\scripts\comfy.py`, rodado com o Python do ComfyUI:

```bash
PY=/c/Users/thiag/Projetos/video-tools/ComfyUI/.venv/Scripts/python.exe
S=~/.claude/skills/comfyui/scripts/comfy.py
$PY $S status                      # GPU e VRAM livre
$PY $S modelos                     # modelos instalados
$PY $S gerar --prompt "..." --largura 1024 --altura 576 --passos 25 --seed 42
$PY $S workflow meu_workflow_api.json --set 6.text="novo prompt" --set 3.seed=7
```
- `gerar` monta um txt2img padrão (checkpoint → KSampler → SaveImage) e usa o primeiro checkpoint se `--modelo` não for dado.
- `workflow` envia um workflow no **formato API** (na interface: menu Workflow → Export (API)). `--set no.campo=valor` troca entradas antes de enviar.
- Os arquivos gerados são copiados para `--saida` (padrão `Videos\Estudio\06_testes\comfyui`) e o script imprime `SALVO: caminho`. Abra a imagem com Read para conferir o resultado antes de mostrar ao Thiago.

## 3. Conferir a GPU

Durante uma geração: `nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv`. Uso alto na RTX 4050 = certo.

## Ajustes por modelo

| Modelo | Resolução | Passos | CFG | Sampler / scheduler |
|---|---|---|---|---|
| SD 1.5 | 512–768 | 25 | 7 | dpmpp_2m / karras |
| SDXL base / finetunes | 1024 (ou 1344x768, 768x1344) | 25–30 | 5–7 | dpmpp_2m / karras |
| SDXL Lightning/Turbo | 1024 / 512 | 4–8 / 1–4 | 1–2 | euler / sgm_uniform |

16:9 para B-roll: 1344x768. 9:16 para Shorts/Reels: 768x1344.

## Baixar modelos

Baixar só com o ok do Thiago (dizer nome, origem e tamanho). Prefira Hugging Face oficial e `.safetensors` (nunca `.ckpt`/`.pt` de origem desconhecida). Diga a licença: alguns modelos (SDXL Turbo, FLUX dev) não permitem uso comercial.

## Nós extras (custom nodes)

Não instale custom nodes sem pedir: são código Python de terceiros que roda com acesso total ao PC. Se precisar, sugira o ComfyUI-Manager e explique o risco.
