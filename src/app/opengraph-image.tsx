import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

// The share card for links to the site: wordmark, line and a gold level strip (the site's motif).
export const alt = "Anakupto: websites for bands and musicians";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
    const logo = await readFile(path.join(process.cwd(), "public/logo.png"));
    const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
    const bars = Array.from({ length: 48 }, (_, i) => 0.18 + 0.8 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.23)));

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "72px 80px",
                    background: "linear-gradient(135deg, #0b0b0e 0%, #050506 55%, #1a1408 100%)",
                    color: "#ffffff",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={logoSrc} width={64} height={64} alt="" />
                    <div style={{ fontSize: 30, letterSpacing: 8, color: "#e59500", textTransform: "uppercase" }}>
                        Side A · Side B
                    </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: -5, lineHeight: 1 }}>Anakupto</div>
                    <div style={{ fontSize: 44, color: "#a1a1aa", marginTop: 18 }}>Websites for bands and musicians</div>
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 70 }}>
                    {bars.map((h, i) => (
                        <div key={i} style={{ width: 14, height: Math.round(h * 70), background: i % 7 === 3 ? "#e59500" : "#3f3f46" }} />
                    ))}
                </div>
            </div>
        ),
        size,
    );
}
