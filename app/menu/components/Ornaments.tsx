// app/menu/[slug]/components/Ornaments.tsx
import { ROYAL } from "../constants/templates";

export function OrnamentDivider({
  className = "",
  subtle = false,
}: {
  className?: string;
  subtle?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 240 24"
      className={className}
      fill="none"
      aria-hidden="true"
      style={{
        contain: "layout paint",
      }}
    >
      <path
        d="M3 12c28-12 47-12 70 0 13 7 23 7 36 0 13-7 23-7 36 0 23 12 42 12 70 0"
        stroke={ROYAL.gold}
        strokeWidth="0.9"
        opacity={subtle ? ".35" : ".72"}
      />

      <path
        d="M92 12h56"
        stroke={ROYAL.gold}
        strokeWidth="0.6"
        opacity=".28"
      />

      <circle
        cx="120"
        cy="12"
        r="2.7"
        fill={ROYAL.gold}
        opacity={subtle ? ".6" : "1"}
      />

      <circle
        cx="120"
        cy="12"
        r="5.2"
        stroke={ROYAL.gold}
        strokeWidth=".6"
        opacity=".4"
      />
    </svg>
  );
}

export function MiniDiamond() {
  return (
    <span
      aria-hidden="true"
      className="inline-block w-1.5 h-1.5 rotate-45"
      style={{
        background: `linear-gradient(135deg, ${ROYAL.goldBright}, ${ROYAL.goldDark})`,
      }}
    />
  );
}

export function CornerFlourish({
  corner,
}: {
  corner: "tl" | "tr" | "bl" | "br";
}) {
  const rotation = {
    tl: 0,
    tr: 90,
    bl: 270,
    br: 180,
  }[corner];

  const position = {
    tl: "top-4 left-4",
    tr: "top-4 right-4",
    bl: "bottom-4 left-4",
    br: "bottom-4 right-4",
  }[corner];

  return (
    <svg
      viewBox="0 0 100 100"
      className={`absolute ${position} w-[62px] h-[62px] md:w-[82px] md:h-[82px] pointer-events-none`}
      style={{
        transform: `rotate(${rotation}deg)`,
        contain: "layout paint",
      }}
      fill="none"
      stroke={ROYAL.gold}
      strokeWidth="1"
      aria-hidden="true"
    >
      <path d="M5 5H55M5 5V55" opacity=".75" />
      <path d="M5 37H17M37 5V17" opacity=".35" />

      <path
        d="M18 42C8 42 5 34 5 26 5 14 14 5 26 5c12 0 20 8 20 20 0 9-6 16-15 16"
        opacity=".68"
      />

      <path
        d="M32 5c14 0 22 8 22 22 0 10-5 16-14 17"
        opacity=".35"
      />

      <circle
        cx="38"
        cy="5"
        r="2.2"
        fill={ROYAL.gold}
        stroke="none"
      />

      <circle
        cx="5"
        cy="38"
        r="2.2"
        fill={ROYAL.gold}
        stroke="none"
      />
    </svg>
  );
}