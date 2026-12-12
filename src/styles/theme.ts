import type React from "react";

export const C = {
  // 60% Primary Surfaces
  base: "var(--bg-canvas)",
  depth: "var(--bg-surface)",
  surface: "var(--bg-surface)",
  card: "var(--bg-surface)",
  cardAlt: "var(--brand-tint)",
  border: "var(--border-subtle)",
  borderLight: "#CBD5E1",

  // 30% Secondary Brand & Structure
  brand: "var(--brand-primary)",
  brandHover: "var(--brand-hover)",
  brandTint: "var(--brand-tint)",
  cyan: "var(--brand-primary)",
  cyanLt: "var(--brand-primary)",
  cyanDk: "var(--brand-hover)",
  purple: "var(--brand-primary)",

  // 10% Accent (CTA)
  accent: "var(--accent-cta)",
  accentHover: "var(--accent-hover)",
  accentTint: "var(--accent-tint)",

  // Semantic Status
  amber: "var(--status-pending)",
  amberLt: "#FCD34D",
  green: "var(--status-available)",
  red: "var(--status-danger)",
  pink: "var(--accent-cta)",

  // Text Neutrals
  tx: "var(--text-primary)",
  txS: "#334155",
  txM: "var(--text-secondary)",
} as const;

export const inp: React.CSSProperties = {
  width: "100%",
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "6px",
  padding: "10px 14px",
  color: "var(--text-primary)",
  fontSize: "14px",
  outline: "none",
  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
};

/** 10% Accent CTA — Primary action buttons (Join Group, Request Borrow, Sign In, etc.) */
export const btnP: React.CSSProperties = {
  background: "var(--accent-cta)",
  color: "#FFFFFF",
  border: "1px solid transparent",
  borderRadius: "6px",
  padding: "9px 18px",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  transition: "background-color 0.15s ease",
};

/** Brand Secondary button — Academic Indigo outline/tint */
export const btnBrand: React.CSSProperties = {
  background: "var(--brand-primary)",
  color: "#FFFFFF",
  border: "1px solid transparent",
  borderRadius: "6px",
  padding: "9px 18px",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  transition: "background-color 0.15s ease",
};

export const btnS: React.CSSProperties = {
  background: "var(--bg-surface)",
  color: "var(--text-primary)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "6px",
  padding: "9px 16px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  transition: "background-color 0.15s ease, border-color 0.15s ease",
};

export const btnD: React.CSSProperties = {
  background: "#FEF2F2",
  color: "#DC2626",
  border: "1px solid #FECACA",
  borderRadius: "6px",
  padding: "7px 14px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  transition: "background-color 0.15s ease",
};

export const btnG: React.CSSProperties = {
  background: "#ECFDF5",
  color: "#059669",
  border: "1px solid #A7F3D0",
  borderRadius: "6px",
  padding: "7px 14px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  transition: "background-color 0.15s ease",
};

export function cardStyle(extra: React.CSSProperties = {}): React.CSSProperties {
  return {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "10px",
    padding: 20,
    ...extra,
  };
}
