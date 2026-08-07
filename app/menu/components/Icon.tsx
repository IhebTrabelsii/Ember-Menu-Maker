// app/menu/[slug]/components/Icon.tsx
import React from "react";

export type IconName =
  | "search"
  | "list"
  | "grid"
  | "card"
  | "sun"
  | "moon"
  | "close"
  | "star"
  | "flame"
  | "chevronLeft"
  | "chevronRight"
  | "sparkle"
  | "check"
  | "settings"
  | "palette"
  | "download"
  | "eye"
  | "eyeOff"
  | "refresh"
  | "lock";

const ICON_PATHS: Record<IconName, string> = {
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-5.5-5.5",
  list: "M4 6h16M4 12h16M4 18h16",
  grid: "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z",
  card: "M3 5h18v6H3V5Zm0 8h18v6H3v-6Z",
  sun: "M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-6.66 1.42-1.42M4.92 19.08l1.42-1.42M19.08 19.08l-1.42-1.42M4.92 4.92 6.34 6.34M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z",
  moon: "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z",
  close: "M6 6l12 12M18 6 6 18",
  star: "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.1 6.5L12 17.3l-5.8 3.2 1.1-6.5-4.8-4.6 6.6-.9L12 2.5Z",
  flame: "M12 2c1 3-3 4-3 8a3 3 0 0 0 6 0c0-1-1-1.5-1-3 2 1 4 4 4 7a6 6 0 0 1-12 0c0-4 2-6 6-12Z",
  chevronLeft: "M15 18l-6-6 6-6",
  chevronRight: "M9 18l6-6-6-6",
  sparkle:
    "M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Zm7 13 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z",
  check: "m5 12 4 4L19 6",
  settings:
    "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm0-13v2m0 15v2m8.49-11.5-1.73 1m-13.52 8 1.73-1m13.52 0-1.73-1m-11.79-7-1.73-1M19.5 12h2M2.5 12h2",
  palette:
    "M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h5a4 4 0 0 0 4-4 6 6 0 0 0-6-6h-3Z",
  download: "M12 3v12m0 0 4-4m-4 4-4-4M5 21h14",
  eye: "M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  eyeOff:
    "m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A11 11 0 0 1 12 5c6 0 9.5 7 9.5 7a18 18 0 0 1-4 4.7M6.6 6.6C3.9 8.2 2.5 12 2.5 12s3.5 7 9.5 7a10.7 10.7 0 0 0 4-.8",
  refresh:
    "M20 11a8 8 0 0 0-14.9-4M4 4v4h4M4 13a8 8 0 0 0 14.9 4M20 20v-4h-4",
  lock: "M6 11V8a6 6 0 1 1 12 0v3m-13 0h14v9H5v-9Z",
};

export function Icon({
  name,
  className = "w-4 h-4",
  style,
}: {
  name: IconName;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}