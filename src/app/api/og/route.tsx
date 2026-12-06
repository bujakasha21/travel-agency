import { ImageResponse } from "next/og";

// OG slika za stranice bez vlastite fotografije: naslov na tamnoplavoj pozadini s Biss znakom.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "Biss Tours").slice(0, 90);
  const subtitle = (searchParams.get("subtitle") || "Autobuske linije, putovanja i ekskurzije od 1991.").slice(0, 120);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0f1e3d", color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "#c41e26", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, fontWeight: 800 }}>B</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 1 }}>BISS TOURS</div>
            <div style={{ fontSize: 22, opacity: 0.7 }}>od 1991.</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05 }}>{title}</div>
          <div style={{ fontSize: 30, opacity: 0.8 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", height: 10, width: 160, background: "#c41e26", borderRadius: 5 }} />
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
