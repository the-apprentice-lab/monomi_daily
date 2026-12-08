import Favorites from "@/components/Favorites";
import { articles, sources } from "@/lib/data";

export default function Favoris() {
  return (
    <main>
      <h1>Mes favoris</h1>
      <Favorites articles={articles} sources={sources} />
    </main>
  );
}
