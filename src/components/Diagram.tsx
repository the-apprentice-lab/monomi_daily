"use client";
import { useEffect, useId, useState } from "react";

const theme = {
  background: "#11151e", primaryColor: "#17233f", primaryBorderColor: "#5b9bff", primaryTextColor: "#eef2fa",
  lineColor: "#ff6ba0", textColor: "#eef2fa", secondaryColor: "#2a1626", tertiaryColor: "#11151e",
  actorBkg: "#17233f", actorBorder: "#5b9bff", actorTextColor: "#eef2fa", signalColor: "#ff6ba0", signalTextColor: "#eef2fa",
  noteBkgColor: "#2a1626", noteBorderColor: "#ff6ba0", noteTextColor: "#eef2fa", labelBoxBkgColor: "#17233f", labelTextColor: "#eef2fa",
  edgeLabelBackground: "#11151e", fontSize: "16px",
};

export default function Diagram({ title, code }: { title: string; code: string }) {
  const id = "d" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        await document.fonts.ready;
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base", themeVariables: theme, fontFamily: "Instrument Sans Variable, system-ui, sans-serif" });
        const out = await mermaid.render(id, code);
        if (alive) setSvg(out.svg);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    return () => { alive = false; };
  }, [id, code]);

  return (
    <figure className={code.startsWith("sequenceDiagram") ? "diagram wide" : "diagram"}>
      <figcaption>{title}</figcaption>
      {failed ? <pre>{code}</pre> : <div role="img" aria-label={title} dangerouslySetInnerHTML={{ __html: svg }} />}
    </figure>
  );
}
