import * as generatedTokens from '../styles/generated/tokens.js';

// Helpers for the Foundations documentation pages: look up palette hex
// values from the generated tokens and check WCAG contrast.

const tokenValues = generatedTokens as unknown as Record<string, string>;

function capitalize(word: string): string {
  return word[0].toUpperCase() + word.slice(1);
}

/** Hex value of a palette step, e.g. paletteHex('green', '800'). */
export function paletteHex(hue: string, step: string): string {
  return tokenValues[`Color${capitalize(hue)}${step}`];
}

/** Resolves a token reference such as "{color.green.800}" to its palette hue and step. */
export function parseColorReference(reference: string): {
  hue: string;
  step: string;
} {
  const referenceMatch = /^\{color\.([a-z-]+)\.(\d+)\}$/.exec(reference);
  if (!referenceMatch) {
    throw new Error(`Not a palette reference: ${reference}`);
  }
  return { hue: referenceMatch[1], step: referenceMatch[2] };
}

/** Step of a brand reference such as "{brand.700}". */
export function parseBrandReference(reference: string): string {
  const stepMatch = /^\{brand\.(\d+)\}$/.exec(reference);
  if (!stepMatch) {
    throw new Error(`Not a brand reference: ${reference}`);
  }
  return stepMatch[1];
}

/**
 * Hex value of a semantic token's reference: "{color.gray.100}" or, for the
 * given brand, "{brand.700}".
 */
export function referenceHex(reference: string, brandHue: string): string {
  if (reference.startsWith('{brand.')) {
    return paletteHex(brandHue, parseBrandReference(reference));
  }
  const { hue, step } = parseColorReference(reference);
  return paletteHex(hue, step);
}

/** Display name for a reference: "{color.gray.100}" -> "gray-100", "{brand.700}" -> "--brand-700". */
export function referenceLabel(reference: string): string {
  if (reference.startsWith('{brand.')) {
    return `--brand-${parseBrandReference(reference)}`;
  }
  const { hue, step } = parseColorReference(reference);
  return `${hue}-${step}`;
}

function relativeLuminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5]
    .map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG contrast ratio between two hex colours. */
export function contrastRatio(
  foregroundHex: string,
  backgroundHex: string
): number {
  const [lighter, darker] = [
    relativeLuminance(foregroundHex),
    relativeLuminance(backgroundHex),
  ].sort((first, second) => second - first);
  return (lighter + 0.05) / (darker + 0.05);
}

/** "5.46:1 Pass" or "2.94:1 Fail". */
export function contrastResult(ratio: number, minimum: number): string {
  return `${ratio.toFixed(2)}:1 ${ratio >= minimum ? 'Pass' : 'Fail'}`;
}

// Add a brand here when adding tokens/brand/<name>.json.
export interface BrandTheme {
  hue: string;
  name: string;
  description: string;
  attribute: string;
}

export const brandThemes: BrandTheme[] = [
  {
    hue: 'amber',
    name: 'Solar Amber',
    description: 'Warm orange-gold. Default.',
    attribute: 'none (default)',
  },
  {
    hue: 'coral',
    name: 'Corona Coral',
    description: 'Red-orange, like a solar flare.',
    attribute: 'data-brand="coral"',
  },
  {
    hue: 'indigo',
    name: 'Deep Indigo',
    description: 'Cool blue-violet.',
    attribute: 'data-brand="indigo"',
  },
];
