import { ImageResponse } from "next/og";

export function iconImage(size: number) {
  const ring = (d: number, color: string) => (
    <div style={{ position: "absolute", width: size * d, height: size * d, left: (size * (1 - d)) / 2, top: (size * (1 - d)) / 2, borderRadius: "50%", border: `${size * 0.03}px solid ${color}` }} />
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#060a10", position: "relative" }}>
        {ring(0.7, "#3a516b")}
        {ring(0.38, "#74d7ff")}
        <div style={{ position: "absolute", width: size * 0.15, height: size * 0.15, left: size * 0.66, top: size * 0.19, borderRadius: "50%", background: "#ffb454" }} />
      </div>
    ),
    { width: size, height: size },
  );
}
