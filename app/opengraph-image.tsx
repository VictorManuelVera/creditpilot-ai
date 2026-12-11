import { ImageResponse } from "next/og";

export const alt = "CreditPilot AI · Smart credit approvals, one chat away";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#0B2545",
          color: "white",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 64 64">
          <path
            d="M32 4C16.5 4 4 14.9 4 28.4c0 7.4 3.8 14 9.7 18.5L11 59.5l13.4-7.3c2.4.5 5 .8 7.6.8 15.5 0 28-10.9 28-24.6S47.5 4 32 4z"
            fill="#FFFFFF"
          />
          <path d="M17 38l10-10 7 6 12-13" fill="none" stroke="#2BC48A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38.5 18.5H48.5V28.5" fill="none" stroke="#2BC48A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ fontSize: 80, fontWeight: 700, marginTop: 40 }}>CreditPilot AI</div>
        <div style={{ fontSize: 40, color: "#2BC48A", marginTop: 16 }}>Smart credit approvals, one chat away</div>
      </div>
    ),
    size
  );
}
