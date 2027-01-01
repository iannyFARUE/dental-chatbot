import { ImageResponse } from "next/og";
import { APP_NAME, LANDING_HEADLINE } from "@/lib/constants";

export const alt = `${APP_NAME}: ${LANDING_HEADLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse can't read Tailwind's theme, so these repeat slate-50, slate-900 and indigo-600.
const COLORS = { background: "#f8fafc", foreground: "#0f172b", primary: "#4f39f6" };

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: COLORS.background,
          color: COLORS.foreground,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 80,
              height: 80,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 20,
              background: COLORS.primary,
            }}
          >
            {/* The Sparkles icon from lucide-react, as used in the Logo component. */}
            <svg
              width="44"
              height="44"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
              <path d="M20 2v4" />
              <path d="M22 4h-4" />
              <circle cx="4" cy="20" r="2" />
            </svg>
          </div>
          <div style={{ fontSize: 48, fontWeight: 600 }}>{APP_NAME}</div>
        </div>
        <div style={{ fontSize: 84, lineHeight: 1.1, letterSpacing: -2 }}>{LANDING_HEADLINE}</div>
      </div>
    ),
    size,
  );
}
