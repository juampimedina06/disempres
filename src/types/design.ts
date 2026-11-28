export type ProjectScope = "brand" | "web" | "app";

export type TemplateId =
  | "general"
  | "mobility"
  | "saas"
  | "fintech"
  | "ecommerce";

export type ModuleId =
  | "brief"
  | "brand"
  | "ux"
  | "flows"
  | "references"
  | "bible";

export type AccessibilityTarget = "AA" | "AAA";

export type ThemeMode = "light" | "dark" | "system";

export type ElevationStyle =
  | "flat"
  | "subtle-border"
  | "soft-shadow"
  | "elevated";

export type IconStyle =
  | "thin-stroke"
  | "regular-stroke"
  | "solid"
  | "duotone";

export type VisualMedium =
  | "editorial-photo"
  | "custom-illustration"
  | "3d-render"
  | "minimal-abstract";

export type ScreenStatus = "pending" | "defined" | "validated";

export interface UserRole {
  id: string;
  name: string;
  description: string;
}

export interface ProjectBrief {
  vision: string;
  targetAudience: string;
  valueProposition: string;
  accessibilityTarget: AccessibilityTarget;
  differentiators: string;
  constraints: string;
  roles: UserRole[];
}

export interface ColorPalette {
  primary: string;
  primaryForeground: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export interface BrandPersonality {
  formalCasual: number;
  luxuryAccessible: number;
  editorialUtilitarian: number;
  calmEnergetic: number;
  archetype: string;
  voiceTone: string;
  doList: string[];
  dontList: string[];
}

export interface MicrocopyBank {
  primaryCta: string;
  secondaryCta: string;
  loadingState: string;
  emptyState: string;
  waitingState: string;
  cancellationPrompt: string;
  errorGeneric: string;
  successToast: string;
}

export interface LogoSystem {
  primaryLabel: string;
  isotypeLabel: string;
  primaryDataUrl: string;
  isotypeDataUrl: string;
  clearSpaceRule: string;
  minSizePx: number;
  monochromeRule: string;
  avoidRules: string;
}

export interface ColorSystem {
  defaultTheme: ThemeMode;
  light: ColorPalette;
  dark: ColorPalette;
}

export interface TypographySystem {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  baseSizePx: number;
  scaleRatio: number;
  useTabularNums: boolean;
  headingWeight: number;
  bodyLineHeight: number;
  notes: string;
}

export interface SurfaceSystem {
  borderRadiusSm: number;
  borderRadiusMd: number;
  borderRadiusLg: number;
  borderRadiusSheet: number;
  elevationStyle: ElevationStyle;
  useGlassBlur: boolean;
  blurIntensityPx: number;
  notes: string;
}

export interface IconographySystem {
  style: IconStyle;
  strokeWidthPx: number;
  visualMedium: VisualMedium;
  mapStyleNotes: string;
  imageryGuidelines: string;
}

export interface BrandIdentity {
  personality: BrandPersonality;
  microcopy: MicrocopyBank;
  logo: LogoSystem;
  colors: ColorSystem;
  typography: TypographySystem;
  surfaces: SurfaceSystem;
  iconography: IconographySystem;
}

export interface UxPatterns {
  navigationPattern: string;
  overlayRules: string;
  loadingPattern: string;
  emptyStateRules: string;
  errorRecoveryRules: string;
  feedbackAndHaptics: string;
  chatAndCommsRules: string;
  mapsAndLiveStateRules: string;
}

export interface WebPlatformSpec {
  breakpoints: string;
  gridSystem: string;
  hoverCursorRules: string;
  browserSupport: string;
}

export interface MobilePlatformSpec {
  osGuidelines: string;
  minTouchTargetPx: number;
  safeAreaRules: string;
  thumbZoneNotes: string;
  nativeGestures: string;
}

export interface PlatformSpecs {
  web: WebPlatformSpec;
  mobile: MobilePlatformSpec;
}

export interface ScreenSpec {
  id: string;
  name: string;
  purpose: string;
  keyElements: string[];
  states: string[];
  status: ScreenStatus;
}

export interface RoleFlow {
  id: string;
  roleId: string;
  roleName: string;
  category: string;
  screens: ScreenSpec[];
}

export interface SavedReference {
  id: string;
  title: string;
  url: string;
  category: string;
  sectionTag: ModuleId;
  notes: string;
}

export interface DesignProject {
  id: string;
  name: string;
  tagline: string;
  templateId: TemplateId;
  scopes: ProjectScope[];
  createdAt: string;
  updatedAt: string;
  brief: ProjectBrief;
  brand: BrandIdentity;
  uxPatterns: UxPatterns;
  platformSpecs: PlatformSpecs;
  flows: RoleFlow[];
  references: SavedReference[];
}
