import { Vitrine } from "@/components/Vitrine";
import { Abertura, Categorias, ComoFunciona, Convite, QuemEsta, Rodape } from "@/components/Secoes";
import { livros } from "@/data/livros";

export default function Home() {
  return (
    <Vitrine livros={livros} abertura={<Abertura />} rodape={<Rodape />}>
      <Categorias />
      <QuemEsta />
      <ComoFunciona />
      <Convite />
    </Vitrine>
  );
}
