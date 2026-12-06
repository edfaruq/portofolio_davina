import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const hearts = [
    [980, 120, 140, 0.9],
    [1080, 380, 90, 0.6],
    [860, 470, 70, 0.45],
    [120, 520, 60, 0.35],
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(135deg, #fffafc 0%, #ffe1ef 55%, #ffc8e1 100%)",
          color: "#2b1020",
        }}
      >
        {hearts.map(([x, y, s, o], i) => (
          <svg key={i} width={s} height={s} viewBox="0 0 32 32" style={{ position: "absolute", left: x, top: y, opacity: o }}>
            <path d="M16 28s-11-6.8-11-14.5A6.2 6.2 0 0 1 16 9.3a6.2 6.2 0 0 1 11 4.2C27 21.2 16 28 16 28z" fill="#ff4fa3" />
          </svg>
        ))}
        <div style={{ display: "flex", flexDirection: "column", padding: "80px 88px" }}>
          <div style={{ fontSize: 24, letterSpacing: 6, color: "#8a5a72", textTransform: "uppercase" }}>Hi there, I&apos;m</div>
          <div style={{ fontSize: 150, fontWeight: 700, fontStyle: "italic", lineHeight: 1, marginTop: 12, display: "flex" }}>
            Davina<span style={{ color: "#ff4fa3" }}>.</span>
          </div>
          <div style={{ fontSize: 34, marginTop: 24, display: "flex" }}>{profile.name}</div>
          <div
            style={{
              marginTop: 36,
              display: "flex",
              alignSelf: "flex-start",
              background: "#ff4fa3",
              color: "#fff",
              borderRadius: 999,
              padding: "14px 28px",
              fontSize: 26,
            }}
          >
            {profile.role} · Content Creator
          </div>
        </div>
      </div>
    ),
    size,
  );
}
