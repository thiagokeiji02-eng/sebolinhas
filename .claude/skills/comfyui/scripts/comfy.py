"""Ponte Claude <-> ComfyUI (servidor local em http://127.0.0.1:8188).

Uso:
  python comfy.py status
  python comfy.py modelos
  python comfy.py gerar --prompt "..." [--negativo "..."] [--modelo arquivo.safetensors]
                        [--largura 1024 --altura 1024 --passos 25 --cfg 6 --seed 123 --lote 1]
                        [--saida pasta]
  python comfy.py workflow arquivo_api.json [--set 6.text="um gato"] [--saida pasta]

So usa a biblioteca padrao do Python. O servidor precisa estar rodando
(iniciar-comfyui.ps1). Imagens/videos gerados sao copiados para --saida.
"""
import argparse, json, os, random, sys, time, urllib.parse, urllib.request, uuid

URL = os.environ.get("COMFY_URL", "http://127.0.0.1:8188")
SAIDA_PADRAO = os.path.join(os.path.expanduser("~"), "Videos", "Estudio", "06_testes", "comfyui")


def req(caminho, dados=None):
    corpo = json.dumps(dados).encode() if dados is not None else None
    r = urllib.request.Request(URL + caminho, data=corpo, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=30) as resp:
        conteudo = resp.read()
    return json.loads(conteudo) if conteudo[:1] in (b"{", b"[") else conteudo


def status():
    s = req("/system_stats")
    for d in s.get("devices", []):
        livre = d.get("vram_free", 0) / 2**30
        total = d.get("vram_total", 0) / 2**30
        print(f"{d.get('name')} | VRAM livre {livre:.1f}/{total:.1f} GB")
    print("ComfyUI", s.get("system", {}).get("comfyui_version", "?"), "| Python", s.get("system", {}).get("python_version", "?")[:7])


def modelos():
    for pasta in ("checkpoints", "loras", "vae", "diffusion_models", "text_encoders"):
        try:
            itens = req(f"/models/{pasta}")
        except Exception:
            itens = []
        print(f"{pasta}: {', '.join(itens) if itens else '(vazio)'}")


def grafo_txt2img(a):
    seed = a.seed if a.seed is not None else random.randint(0, 2**32 - 1)
    return {
        "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": a.modelo}},
        "5": {"class_type": "EmptyLatentImage", "inputs": {"width": a.largura, "height": a.altura, "batch_size": a.lote}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": a.prompt, "clip": ["4", 1]}},
        "7": {"class_type": "CLIPTextEncode", "inputs": {"text": a.negativo, "clip": ["4", 1]}},
        "3": {"class_type": "KSampler", "inputs": {
            "seed": seed, "steps": a.passos, "cfg": a.cfg, "sampler_name": a.sampler,
            "scheduler": a.scheduler, "denoise": 1.0, "model": ["4", 0],
            "positive": ["6", 0], "negative": ["7", 0], "latent_image": ["5", 0]}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {"class_type": "SaveImage", "inputs": {"filename_prefix": "claude", "images": ["8", 0]}},
    }, seed


def aplicar_sets(grafo, sets):
    for s in sets or []:
        chave, valor = s.split("=", 1)
        no, campo = chave.split(".", 1)
        try:
            valor = json.loads(valor)
        except json.JSONDecodeError:
            pass
        grafo[no]["inputs"][campo] = valor


def executar(grafo, saida):
    cliente = uuid.uuid4().hex
    r = req("/prompt", {"prompt": grafo, "client_id": cliente})
    if r.get("node_errors"):
        sys.exit("Erro no workflow: " + json.dumps(r["node_errors"], ensure_ascii=False)[:1500])
    pid = r["prompt_id"]
    inicio = time.time()
    print(f"Na fila: {pid}")
    while True:
        h = req(f"/history/{pid}")
        if pid in h:
            break
        time.sleep(1)
    info = h[pid]
    if info.get("status", {}).get("status_str") == "error":
        msgs = [m for m in info["status"].get("messages", []) if m[0] == "execution_error"]
        sys.exit("Falhou: " + json.dumps(msgs, ensure_ascii=False)[:1500])
    os.makedirs(saida, exist_ok=True)
    salvos = []
    for no in info.get("outputs", {}).values():
        for tipo in ("images", "gifs", "videos", "audio"):
            for f in no.get(tipo, []):
                if f.get("type") != "output":
                    continue
                q = urllib.parse.urlencode({"filename": f["filename"], "subfolder": f.get("subfolder", ""), "type": "output"})
                dados = req(f"/view?{q}")
                destino = os.path.join(saida, f["filename"])
                with open(destino, "wb") as fh:
                    fh.write(dados)
                salvos.append(destino)
    print(f"Pronto em {time.time() - inicio:.1f}s")
    for s in salvos:
        print("SALVO:", s)


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("status")
    sub.add_parser("modelos")
    g = sub.add_parser("gerar")
    g.add_argument("--prompt", required=True)
    g.add_argument("--negativo", default="blurry, low quality, watermark, text, deformed")
    g.add_argument("--modelo")
    g.add_argument("--largura", type=int, default=1024)
    g.add_argument("--altura", type=int, default=1024)
    g.add_argument("--passos", type=int, default=25)
    g.add_argument("--cfg", type=float, default=6.0)
    g.add_argument("--sampler", default="dpmpp_2m")
    g.add_argument("--scheduler", default="karras")
    g.add_argument("--seed", type=int)
    g.add_argument("--lote", type=int, default=1)
    g.add_argument("--saida", default=SAIDA_PADRAO)
    w = sub.add_parser("workflow")
    w.add_argument("arquivo")
    w.add_argument("--set", action="append", help='no.campo=valor, ex: 6.text="um gato"')
    w.add_argument("--saida", default=SAIDA_PADRAO)
    a = p.parse_args()

    try:
        if a.cmd == "status":
            status()
        elif a.cmd == "modelos":
            modelos()
        elif a.cmd == "gerar":
            if not a.modelo:
                ckpts = req("/models/checkpoints")
                if not ckpts:
                    sys.exit("Nenhum checkpoint em models/checkpoints. Baixe um modelo primeiro.")
                a.modelo = ckpts[0]
            grafo, seed = grafo_txt2img(a)
            print(f"Modelo {a.modelo} | seed {seed} | {a.largura}x{a.altura} | {a.passos} passos")
            executar(grafo, a.saida)
        elif a.cmd == "workflow":
            with open(a.arquivo, encoding="utf-8") as fh:
                grafo = json.load(fh)
            aplicar_sets(grafo, a.set)
            executar(grafo, a.saida)
    except urllib.error.URLError:
        sys.exit(f"ComfyUI nao responde em {URL}. Rode iniciar-comfyui.ps1 primeiro.")


if __name__ == "__main__":
    main()
