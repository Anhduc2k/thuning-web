import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/site";

const assets = Promise.all([
  readFile(join(process.cwd(), "src/assets/BeVietnamPro-Bold.ttf")),
  readFile(join(process.cwd(), "src/assets/BeVietnamPro-Medium.ttf")),
  readFile(join(process.cwd(), "public/logo.png"), "base64"),
]);

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const title = (q.get("title") || site.name).slice(0, 120);
  const kicker = (q.get("kicker") || "").slice(0, 60);
  const [bold, medium, logo] = await assets;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#16212b", color: "#fff", fontFamily: "BVP" }}>
        <div style={{ height: 12, background: "#cc4a0a", display: "flex" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px" }}>
          {kicker && <div style={{ fontSize: 30, fontWeight: 500, color: "#ffc21a", marginBottom: 24 }}>{kicker}</div>}
          <div style={{ fontSize: title.length > 60 ? 56 : 72, fontWeight: 700, lineHeight: 1.15, letterSpacing: -1 }}>{title}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "0 80px 56px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/png;base64,${logo}`} width={72} height={72} alt="" style={{ borderRadius: 8 }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{site.name}</div>
            <div style={{ fontSize: 22, fontWeight: 500, color: "#aab4be" }}>{`${site.url.replace("https://", "")} · ${site.phoneDisplay}`}</div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "BVP", data: bold, weight: 700, style: "normal" },
        { name: "BVP", data: medium, weight: 500, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    },
  );
}
