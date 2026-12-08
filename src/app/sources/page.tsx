import { health, sources } from "@/lib/data";

export default function Sources() {
  return (
    <main>
      <h1>Sources</h1>
      <p className="sub">Un flux en rouge a échoué au dernier passage : le reste continue de fonctionner. Pour ajouter une source, utilise <code>/add-source</code> dans Claude Code.</p>
      {sources.map((s) => {
        const h = health[s.id];
        return (
          <div className="card" key={s.id}>
            <h3><a href={s.site} target="_blank" rel="noopener noreferrer">{s.name}</a></h3>
            <div className="meta">
              {!s.feed ? <span className="chip">pas de flux, ouvrir le site</span>
                : !h ? <span className="chip">pas encore lu</span>
                : h.ok ? <span className="chip green">ok, {h.count} entrées</span>
                : <span className="chip red">échec : {h.error}</span>}
              {s.tags.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
            {s.note && <p className="sub" style={{ margin: "6px 0 0" }}>{s.note}</p>}
          </div>
        );
      })}
    </main>
  );
}
