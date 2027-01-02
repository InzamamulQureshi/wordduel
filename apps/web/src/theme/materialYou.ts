import {
  Hct,
  MaterialDynamicColors,
  SchemeTonalSpot,
  argbFromHex,
  hexFromArgb,
} from '@material/material-color-utilities';

export interface SeedOption {
  name: string;
  hex: string;
}

export const MATERIAL_YOU_SEEDS: SeedOption[] = [
  { name: 'Indigo', hex: '#6750A4' },
  { name: 'Teal', hex: '#006874' },
  { name: 'Crimson', hex: '#9C4146' },
  { name: 'Sage', hex: '#386A20' },
  { name: 'Amber', hex: '#7C5800' },
];

export const DEFAULT_SEED_HEX = '#6750A4';

const TOKEN_MAP = [
  ['--md-primary', MaterialDynamicColors.primary],
  ['--md-on-primary', MaterialDynamicColors.onPrimary],
  ['--md-primary-container', MaterialDynamicColors.primaryContainer],
  ['--md-on-primary-container', MaterialDynamicColors.onPrimaryContainer],
  ['--md-secondary', MaterialDynamicColors.secondary],
  ['--md-on-secondary', MaterialDynamicColors.onSecondary],
  ['--md-secondary-container', MaterialDynamicColors.secondaryContainer],
  ['--md-on-secondary-container', MaterialDynamicColors.onSecondaryContainer],
  ['--md-tertiary', MaterialDynamicColors.tertiary],
  ['--md-on-tertiary', MaterialDynamicColors.onTertiary],
  ['--md-tertiary-container', MaterialDynamicColors.tertiaryContainer],
  ['--md-on-tertiary-container', MaterialDynamicColors.onTertiaryContainer],
  ['--md-error', MaterialDynamicColors.error],
  ['--md-on-error', MaterialDynamicColors.onError],
  ['--md-error-container', MaterialDynamicColors.errorContainer],
  ['--md-on-error-container', MaterialDynamicColors.onErrorContainer],
  ['--md-surface', MaterialDynamicColors.surface],
  ['--md-surface-container-lowest', MaterialDynamicColors.surfaceContainerLowest],
  ['--md-surface-container-low', MaterialDynamicColors.surfaceContainerLow],
  ['--md-surface-container', MaterialDynamicColors.surfaceContainer],
  ['--md-surface-container-high', MaterialDynamicColors.surfaceContainerHigh],
  ['--md-surface-container-highest', MaterialDynamicColors.surfaceContainerHighest],
  ['--md-on-surface', MaterialDynamicColors.onSurface],
  ['--md-on-surface-variant', MaterialDynamicColors.onSurfaceVariant],
  ['--md-outline', MaterialDynamicColors.outline],
  ['--md-outline-variant', MaterialDynamicColors.outlineVariant],
] as const;

export function applyMaterialYouTheme(seedHex: string, isDark: boolean): void {
  const sourceHct = Hct.fromInt(argbFromHex(seedHex));
  const scheme = new SchemeTonalSpot(sourceHct, isDark, 0);
  const root = document.documentElement;

  for (const [cssVar, dynamicColor] of TOKEN_MAP) {
    root.style.setProperty(cssVar, hexFromArgb(dynamicColor.getArgb(scheme)));
  }

  const surfaceHex = hexFromArgb(MaterialDynamicColors.surface.getArgb(scheme));
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', surfaceHex);
  }
}
