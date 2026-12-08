import SourceList from "@/components/SourceList";
import { health, sources } from "@/lib/data";

export default function Sources() {
  return (
    <main>
      <h1>Sources</h1>
      <p className="sub">Choisis tes favoris et ce que tu veux masquer. Tes choix restent sur cet appareil.</p>
      <SourceList sources={sources} health={health} />
    </main>
  );
}
