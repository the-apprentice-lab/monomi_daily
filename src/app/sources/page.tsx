import SourceList from "@/components/SourceList";
import { articles, health, sources } from "@/lib/data";

export default function Sources() {
  const items = sources.map((s) => {
    const own = articles.filter((a) => a.source === s.id);
    return {
      ...s,
      image: own.find((a) => a.image)?.image,
      latest: own[0]?.title,
      count: own.length,
      error: health[s.id]?.ok === false ? health[s.id].error : undefined,
    };
  });
  return (
    <main>
      <h1>Sources</h1>
      <p className="sub">Choisis tes favoris et ce que tu veux masquer. Tes choix restent sur cet appareil.</p>
      <SourceList sources={items} />
    </main>
  );
}
