import { ImageResponse } from "next/og";

export const alt = "NeuraScope: AI and tech news, plus one AI lesson a day";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CX = 930, CY = 315;
const DOTS = [[60, -150, "#ffb454"], [-90, -100, "#74d7ff"], [130, 40, "#ffb454"], [-150, 60, "#ffb454"], [20, 110, "#74d7ff"], [-30, -40, "#ffb454"], [90, 170, "#74d7ff"]] as const;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#060a10", color: "#e3ebf2" }}>
        {[70, 145, 220].map((r) => (
          <div key={r} style={{ position: "absolute", left: CX - r, top: CY - r, width: r * 2, height: r * 2, borderRadius: "50%", border: "2px solid #3a516b" }} />
        ))}
        {DOTS.map(([x, y, color]) => (
          <div key={`${x}${y}`} style={{ position: "absolute", left: CX + x - 10, top: CY + y - 10, width: 20, height: 20, borderRadius: "50%", background: color }} />
        ))}
        <div style={{ position: "absolute", left: 80, top: 190, width: 600, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, letterSpacing: -3 }}>NeuraScope</div>
          <div style={{ fontSize: 38, lineHeight: 1.35, marginTop: 20, color: "#93a4b6" }}>AI and tech news on a live radar, plus one simple AI lesson a day</div>
        </div>
      </div>
    ),
    size,
  );
}
