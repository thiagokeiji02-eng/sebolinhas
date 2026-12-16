// Esqueleto enquanto uma tela do painel carrega: blocos --superficie-2 no formato do conteúdo.
export default function Carregando() {
  return (
    <div className="esqueleto" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando</span>
      <div className="esqueleto__bloco esqueleto__bloco--titulo" />
      <div className="esqueleto__linha">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="esqueleto__bloco esqueleto__bloco--kpi" />
        ))}
      </div>
      <div className="esqueleto__bloco esqueleto__bloco--grande" />
    </div>
  );
}
