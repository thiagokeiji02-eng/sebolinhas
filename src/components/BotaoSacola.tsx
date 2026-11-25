"use client";

export function BotaoSacola({ naSacola, onAdicionar }: { naSacola: boolean; onAdicionar: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdicionar}
      disabled={naSacola}
      className="rounded-full bg-papel px-5 py-2.5 font-medium text-pano transition hover:bg-white disabled:bg-papel/20 disabled:text-papel"
    >
      {naSacola ? "Na sacola" : "Adicionar à sacola"}
    </button>
  );
}
