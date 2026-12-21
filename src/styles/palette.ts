export const PALETTE = {
  dark: {
    void: '#0B0E14',
    ink: '#0F141D',
    drawer: '#0D1119',
    graphite: '#161D28',
    elevated: '#1C2432',
    text: '#EDEFE9',
    muted: '#949EAE',
    accent: '#83B2A4',
    accentHover: '#96C2B5',
    secondary: '#6E85A3',
    border: 'rgba(237, 239, 233, 0.14)',
    borderStrong: 'rgba(237, 239, 233, 0.24)',
    borderSubtle: 'rgba(237, 239, 233, 0.10)',
  },
  light: {
    porcelain: '#EFF0EB',
    alabaster: '#F6F6F3',
    text: '#141923',
    textSoft: '#2E3542',
    muted: '#4E5664',
    accent: '#24594F',
    accentHover: '#1B463E',
    secondary: '#334A66',
    border: 'rgba(20, 25, 35, 0.16)',
    borderStrong: 'rgba(20, 25, 35, 0.28)',
    borderSubtle: 'rgba(20, 25, 35, 0.12)',
  },
  rgb: {
    void: [11, 14, 20] as const,
    ink: [15, 20, 29] as const,
    graphite: [22, 29, 40] as const,
    porcelain: [239, 240, 235] as const,
    paperWhite: [237, 239, 233] as const,
    celadon: [131, 178, 164] as const,
    verdigris: [36, 89, 79] as const,
    slateBlue: [110, 133, 163] as const,
    lightInk: [20, 25, 35] as const,
  },
  glsl: {
    void: 'vec3(0.043, 0.055, 0.078)',
    celadon: 'vec3(0.514, 0.698, 0.643)',
    porcelain: 'vec3(0.929, 0.937, 0.914)',
    slateBlue: 'vec3(0.431, 0.522, 0.639)',
  },
} as const;

export type LogoVariant = 'dark' | 'void' | 'light' | 'alabaster';

export const LOGO_VARIANTS: Record<
  LogoVariant,
  {
    bg: string;
    voidFill: string;
    ringStroke: string;
    outerArcColor: string;
    innerArcColor: string;
    starColor: string;
  }
> = {
  dark: {
    bg: PALETTE.dark.ink,
    voidFill: PALETTE.dark.ink,
    ringStroke: 'rgba(237, 239, 233, 0.20)',
    outerArcColor: PALETTE.dark.accent,
    innerArcColor: 'rgba(237, 239, 233, 0.56)',
    starColor: PALETTE.dark.text,
  },
  void: {
    bg: PALETTE.dark.void,
    voidFill: PALETTE.dark.void,
    ringStroke: 'rgba(237, 239, 233, 0.22)',
    outerArcColor: PALETTE.dark.accent,
    innerArcColor: 'rgba(110, 133, 163, 0.72)',
    starColor: PALETTE.dark.text,
  },
  light: {
    bg: PALETTE.light.porcelain,
    voidFill: PALETTE.light.porcelain,
    ringStroke: 'rgba(20, 25, 35, 0.20)',
    outerArcColor: PALETTE.light.accent,
    innerArcColor: 'rgba(20, 25, 35, 0.45)',
    starColor: PALETTE.light.text,
  },
  alabaster: {
    bg: PALETTE.light.alabaster,
    voidFill: PALETTE.light.alabaster,
    ringStroke: 'rgba(20, 25, 35, 0.20)',
    outerArcColor: PALETTE.light.accent,
    innerArcColor: 'rgba(20, 25, 35, 0.45)',
    starColor: PALETTE.light.text,
  },
};
