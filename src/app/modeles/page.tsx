import ModelBoard from "@/components/ModelBoard";
import { benchRuns, models } from "@/lib/data";

export const metadata = { title: "Modèles IA, comparatif | Monomi Daily" };

export default function Modeles() {
  return (
    <main>
      <h1>Comparatif des modèles</h1>
      <p className="sub">France, États-Unis, Chine, Afrique. Chaque ligne renvoie à sa page officielle et à sa date de lecture. « n.i. » veut dire non indiqué sur la source, pas zéro.</p>
      <ModelBoard models={models} runs={benchRuns} />
    </main>
  );
}
