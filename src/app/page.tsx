import { Vitrine } from "@/components/Vitrine";
import { livros } from "@/data/livros";

export default function Home() {
  return <Vitrine livros={livros} />;
}
