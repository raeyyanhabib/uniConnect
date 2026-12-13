import type React from "react";

export const C = {
  // 60% Primary Surfaces
  base: "var(--bg-canvas)",
  depth: "var(--bg-surface)",
  surface: "var(--bg-surface)",
  card: "var(--bg-surface)",
  cardAlt: "var(--brand-tint)",
  border: "var(--border-subtle)",
  borderLight: "var(--border-hover)",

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

  // Semantic Surfaces
  successBg: "var(--success-bg)",
  successBorder: "var(--success-border)",
  successText: "var(--success-text)",
  warningBg: "var(--warning-bg)",
  warningText: "var(--warning-text)",
  dangerBg: "var(--danger-bg)",
  dangerBorder: "var(--danger-border)",
  dangerText: "var(--danger-text)",
  neutralBg: "var(--neutral-bg)",
  neutralText: "var(--neutral-text)",

  // Text Neutrals
  tx: "var(--text-primary)",
  txS: "var(--text-primary)",
  txM: "var(--text-secondary)",
} as const;

export const inp: React.CSSProperties = {
  width: "100%",
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "6px",
  padding: "10px 14px",
  minHeight: "42px",
  color: "var(--text-primary)",
  fontSize: "14px",
  outline: "none",
  transition: "border-color 150ms ease, background-color 150ms ease",
};

/** 10% Accent CTA — Primary action buttons */
export const btnP: React.CSSProperties = {
  background: "var(--accent-cta)",
  color: "#FFFFFF",
  border: "1px solid transparent",
  borderRadius: "6px",
  padding: "9px 18px",
  minHeight: "40px",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  transition: "background-color 150ms ease",
};

/** Brand Secondary button — Academic Indigo */
export const btnBrand: React.CSSProperties = {
  background: "var(--brand-primary)",
  color: "#FFFFFF",
  border: "1px solid transparent",
  borderRadius: "6px",
  padding: "9px 18px",
  minHeight: "40px",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  transition: "background-color 150ms ease",
};

export const btnS: React.CSSProperties = {
  background: "var(--bg-surface)",
  color: "var(--text-primary)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "6px",
  padding: "9px 16px",
  minHeight: "40px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  transition: "background-color 150ms ease, border-color 150ms ease",
};

export const btnD: React.CSSProperties = {
  background: "var(--danger-bg)",
  color: "var(--danger-text)",
  border: "1px solid var(--danger-border)",
  borderRadius: "6px",
  padding: "7px 14px",
  minHeight: "36px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  transition: "background-color 150ms ease",
};

export const btnG: React.CSSProperties = {
  background: "var(--success-bg)",
  color: "var(--success-text)",
  border: "1px solid var(--success-border)",
  borderRadius: "6px",
  padding: "7px 14px",
  minHeight: "36px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  transition: "background-color 150ms ease",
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
