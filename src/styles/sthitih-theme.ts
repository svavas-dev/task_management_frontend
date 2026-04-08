// src/styles/sthitih-theme.ts
// ─── Sthitih Design System V3 — "Rich & Warmer" ───
// Single source of truth for all design tokens.
// All components import from here instead of defining local color objects.

export const colors = {
  // ── Primary Palette ──
  charcoal: '#1C1917',
  cream: '#E6D3C0',
  copper: '#C25E3A',

  // ── Secondary & Organic Tones ──
  forest: '#26452B',
  sage: '#96A17B',
  sand: '#D6B598',
  alabaster: 'rgba(255, 255, 255, 0.3)',

  // ── Extended Charcoal Scale ──
  charcoalLight: '#2C2520',
  charcoalMid: '#3D3530',
  charcoalSoft: '#4A413B',

  // ── Extended Copper Scale ──
  copperLight: '#D4795A',
  copperDark: '#A34E2E',
  copperMuted: 'rgba(194, 94, 58, 0.15)',

  // ── Extended Cream Scale ──
  creamLight: '#F2E8DA',
  creamDark: '#D4BC9E',
  creamSoft: '#EDE0D0',

  // ── Functional Colors ──
  success: '#4A7C59',      // Deep forest green
  successLight: '#6B9E78',
  warning: '#C4912E',      // Warm amber
  warningLight: '#D4A94E',
  danger: '#B54A3A',       // Warm red-brown
  dangerLight: '#D06A5A',
  info: '#5A7E8C',         // Muted teal

  // ── Text Colors ──
  textPrimary: '#1C1917',
  textSecondary: '#4A413B',
  textTertiary: '#7A6E64',
  textMuted: '#A69A8E',
  textOnDark: '#E6D3C0',
  textOnAccent: '#FEFCF9',

  // ── Surface Colors ──
  surfacePrimary: '#FEFCF9',     // Near-white warm
  surfaceSecondary: '#F7F0E7',   // Soft cream
  surfaceTertiary: '#EDE0D0',    // Warm sand
  surfaceElevated: '#FFFFFF',

  // ── Border & Divider ──
  border: 'rgba(28, 25, 23, 0.10)',
  borderStrong: 'rgba(28, 25, 23, 0.18)',
  borderOnDark: 'rgba(230, 211, 192, 0.15)',
  divider: 'rgba(28, 25, 23, 0.06)',

  // ── Shadow ──
  shadowSoft: 'rgba(28, 25, 23, 0.04)',
  shadowMedium: 'rgba(28, 25, 23, 0.08)',
  shadowStrong: 'rgba(28, 25, 23, 0.14)',

  // ── Overlay ──
  overlay: 'rgba(28, 25, 23, 0.5)',
  overlayLight: 'rgba(28, 25, 23, 0.3)',
};

export const gradients = {
  // ── Body & Page ──
  body: 'linear-gradient(135deg, #EAD7C3 0%, #DFCAAD 50%, #D4B999 100%)',

  // ── Primary Gradients ──
  copperWarm: 'linear-gradient(135deg, #C25E3A, #D4795A)',
  charcoalDeep: 'linear-gradient(135deg, #1C1917, #2C2520)',
  charcoalCopper: 'linear-gradient(135deg, #1C1917 0%, #C25E3A 100%)',

  // ── Secondary Gradients ──
  forestSage: 'linear-gradient(135deg, #26452B, #96A17B)',
  creamSand: 'linear-gradient(135deg, #E6D3C0, #D6B598)',
  sandCopper: 'linear-gradient(135deg, #D6B598, #C25E3A)',

  // ── Glass Surface ──
  glassLight: 'linear-gradient(145deg, rgba(255,255,255,0.6), rgba(255,255,255,0.2))',
  glassDark: 'linear-gradient(145deg, rgba(28,25,23,0.8), rgba(28,25,23,0.6))',

  // ── Accent ──
  shimmer: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',

  // ── Sidebar ──
  sidebar: 'linear-gradient(180deg, #1C1917 0%, #2C2520 100%)',
};

export const shadows = {
  xs: `0 1px 2px ${colors.shadowSoft}`,
  sm: `0 2px 8px ${colors.shadowSoft}`,
  md: `0 4px 16px ${colors.shadowMedium}`,
  lg: `0 8px 32px ${colors.shadowMedium}`,
  xl: `0 16px 48px ${colors.shadowStrong}`,
  glow: `0 0 24px rgba(194, 94, 58, 0.2)`,
  glowStrong: `0 0 40px rgba(194, 94, 58, 0.35)`,
  card: `0 4px 12px ${colors.shadowSoft}, 0 1px 3px ${colors.shadowMedium}`,
  elevated: `0 12px 40px -8px ${colors.shadowStrong}`,
  inner: `inset 0 1px 2px ${colors.shadowSoft}`,
};

export const radii = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  '2xl': '24px',
  full: '9999px',
};

export const typography = {
  fontDisplay: "'Outfit', system-ui, -apple-system, sans-serif",
  fontSans: "'Inter', system-ui, -apple-system, sans-serif",
};

// ── Convenience: pre-built component styles ──
export const componentStyles = {
  // Glass card on light background
  glassCard: {
    background: 'rgba(255, 255, 255, 0.6)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: `1px solid rgba(255, 255, 255, 0.4)`,
    borderRadius: radii.xl,
    boxShadow: shadows.card,
  },
  // Glass card on dark background
  glassDark: {
    background: 'rgba(28, 25, 23, 0.7)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: `1px solid ${colors.borderOnDark}`,
    borderRadius: radii.xl,
    boxShadow: shadows.lg,
  },
  // Primary button
  buttonPrimary: {
    background: colors.charcoal,
    color: colors.textOnAccent,
    borderRadius: radii.lg,
    fontWeight: 600,
    boxShadow: shadows.md,
  },
  // Primary button hover
  buttonPrimaryHover: {
    background: colors.copper,
    boxShadow: shadows.glow,
  },
  // Secondary button
  buttonSecondary: {
    background: colors.forest,
    color: colors.textOnAccent,
    borderRadius: radii.lg,
    fontWeight: 600,
    boxShadow: shadows.sm,
  },
  // Outline button
  buttonOutline: {
    background: 'transparent',
    color: colors.copper,
    border: `1.5px solid ${colors.copper}`,
    borderRadius: radii.lg,
    fontWeight: 600,
  },
  // Input field
  inputField: {
    background: colors.surfacePrimary,
    border: `1px solid ${colors.border}`,
    borderRadius: radii.md,
    color: colors.textPrimary,
    fontSize: '14px',
  },
  inputFieldFocus: {
    borderColor: colors.copper,
    boxShadow: `0 0 0 3px ${colors.copperMuted}`,
  },
};

// ── Default export ──
const theme = {
  colors,
  gradients,
  shadows,
  radii,
  typography,
  componentStyles,
};

export default theme;
