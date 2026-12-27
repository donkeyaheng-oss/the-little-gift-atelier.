import type { FlowerType, FoliageType, RibbonStyle, WrappingStyle } from '../types/gift';

export interface FlowerCatalogItem {
  type: FlowerType;
  label: string;
  meaning: string;
  defaultColor: string;
  colors: Array<{ name: string; hex: string }>;
  defaultScale: number;
}

export const FLOWER_CATALOG: FlowerCatalogItem[] = [
  {
    type: 'rose',
    label: 'Garden Rose',
    meaning: 'Deep devotion',
    defaultColor: '#b9445a',
    defaultScale: 1.05,
    colors: [
      { name: 'Velvet Crimson', hex: '#9e263c' },
      { name: 'Blush Rose', hex: '#e598a6' },
      { name: 'Ivory Cream', hex: '#f7efe3' },
      { name: 'Champagne Peach', hex: '#e8b39a' },
      { name: 'Dusty Mauve', hex: '#a96e82' },
      { name: 'Golden Honey', hex: '#dfae56' },
    ],
  },
  {
    type: 'peony',
    label: 'Peony',
    meaning: 'Tenderness & grace',
    defaultColor: '#eab3bf',
    defaultScale: 1.2,
    colors: [
      { name: 'Soft Peony', hex: '#eab3bf' },
      { name: 'Coral Charm', hex: '#e2887d' },
      { name: 'Cloud White', hex: '#f9f2ec' },
      { name: 'Deep Garnet', hex: '#8c2d49' },
      { name: 'Rosewood', hex: '#c87385' },
    ],
  },
  {
    type: 'tulip',
    label: 'Tulip',
    meaning: 'Warm affection',
    defaultColor: '#df7b8f',
    defaultScale: 1.0,
    colors: [
      { name: 'Rose Pink', hex: '#df7b8f' },
      { name: 'Apricot', hex: '#eca074' },
      { name: 'Buttercream', hex: '#f2d982' },
      { name: 'Plum Wine', hex: '#7c2e50' },
      { name: 'Soft Lilac', hex: '#b89ed0' },
      { name: 'Ivory Silk', hex: '#f5efe6' },
    ],
  },
  {
    type: 'sunflower',
    label: 'Sunflower',
    meaning: 'Adoration & light',
    defaultColor: '#e8b43c',
    defaultScale: 1.15,
    colors: [
      { name: 'Golden Sun', hex: '#e8b43c' },
      { name: 'Warm Ochre', hex: '#d89132' },
      { name: 'Pale Lemon', hex: '#efd16d' },
      { name: 'Autumn Russet', hex: '#c1653c' },
    ],
  },
  {
    type: 'hydrangea',
    label: 'Hydrangea',
    meaning: 'Heartfelt gratitude',
    defaultColor: '#a6c0dc',
    defaultScale: 1.25,
    colors: [
      { name: 'Powder Blue', hex: '#a6c0dc' },
      { name: 'Blush Cloud', hex: '#e8bcc6' },
      { name: 'Soft Lavender', hex: '#bfb0db' },
      { name: 'Antique Ivory', hex: '#f1ebe0' },
      { name: 'Sage Mist', hex: '#b4cdb8' },
    ],
  },
  {
    type: 'babys-breath',
    label: "Baby's Breath",
    meaning: 'Pure tenderness',
    defaultColor: '#f7f3ed',
    defaultScale: 1.0,
    colors: [
      { name: 'Snow White', hex: '#f7f3ed' },
      { name: 'Blush Tint', hex: '#f7dce1' },
      { name: 'Champagne', hex: '#f2e2c8' },
    ],
  },
  {
    type: 'daisy',
    label: 'Daisy',
    meaning: 'Joy & friendship',
    defaultColor: '#fbf7ef',
    defaultScale: 0.95,
    colors: [
      { name: 'Meadow White', hex: '#fbf7ef' },
      { name: 'Buttercup', hex: '#f7de8b' },
      { name: 'Sweet Pink', hex: '#f4cbd4' },
      { name: 'Sky Tint', hex: '#d2e6f2' },
    ],
  },
  {
    type: 'lily',
    label: 'Calla & Lily',
    meaning: 'Quiet elegance',
    defaultColor: '#f7f1e8',
    defaultScale: 1.1,
    colors: [
      { name: 'Pearl White', hex: '#f7f1e8' },
      { name: 'Blush Lily', hex: '#f0b8c5' },
      { name: 'Peach Glow', hex: '#f0b592' },
      { name: 'Plum Dusk', hex: '#8b4363' },
    ],
  },
  {
    type: 'carnation',
    label: 'Carnation',
    meaning: 'Admiration',
    defaultColor: '#df9aa8',
    defaultScale: 1.0,
    colors: [
      { name: 'Dusty Pink', hex: '#df9aa8' },
      { name: 'Claret Red', hex: '#9c2d40' },
      { name: 'Ivory Lace', hex: '#f5ede4' },
      { name: 'Peach Cream', hex: '#edb99f' },
      { name: 'Pale Mauve', hex: '#c8a7c7' },
    ],
  },
  {
    type: 'cherry-blossom',
    label: 'Cherry Blossom',
    meaning: 'Fleeting beauty',
    defaultColor: '#f6cad4',
    defaultScale: 1.05,
    colors: [
      { name: 'Sakura Blush', hex: '#f6cad4' },
      { name: 'White Petal', hex: '#fff5f7' },
      { name: 'Deep Rose', hex: '#e290a6' },
    ],
  },
  {
    type: 'lavender',
    label: 'Lavender',
    meaning: 'Serenity',
    defaultColor: '#967eb8',
    defaultScale: 1.05,
    colors: [
      { name: 'Provence Violet', hex: '#967eb8' },
      { name: 'Soft Lilac', hex: '#b6a1d1' },
      { name: 'Deep Iris', hex: '#6f5991' },
    ],
  },
  {
    type: 'orchid',
    label: 'Orchid',
    meaning: 'Rare beauty',
    defaultColor: '#ebe0ea',
    defaultScale: 1.1,
    colors: [
      { name: 'Ivory Orchid', hex: '#f6f1ee' },
      { name: 'Orchid Blush', hex: '#e5b0cf' },
      { name: 'Royal Plum', hex: '#8e4577' },
      { name: 'Golden Mist', hex: '#ebd59b' },
    ],
  },
  {
    type: 'camellia',
    label: 'Camellia',
    meaning: 'Steady love',
    defaultColor: '#d97e8c',
    defaultScale: 1.05,
    colors: [
      { name: 'Rose Camellia', hex: '#d97e8c' },
      { name: 'White Silk', hex: '#faf4ee' },
      { name: 'Crimson Velvet', hex: '#9e2e43' },
      { name: 'Peach Blossom', hex: '#ebb09a' },
    ],
  },
  {
    type: 'anemone',
    label: 'Anemone',
    meaning: 'True longing',
    defaultColor: '#f5efe8',
    defaultScale: 1.0,
    colors: [
      { name: 'Panda Ivory', hex: '#f5efe8' },
      { name: 'Bordeaux', hex: '#7f243b' },
      { name: 'Periwinkle', hex: '#8f9bcf' },
      { name: 'Blush Cream', hex: '#f2ccd2' },
    ],
  },
];

export const FOLIAGE_CATALOG: Array<{
  type: FoliageType;
  label: string;
  defaultColor: string;
  colors: Array<{ name: string; hex: string }>;
}> = [
  {
    type: 'eucalyptus',
    label: 'Eucalyptus',
    defaultColor: '#6d8d7d',
    colors: [
      { name: 'Silver Sage', hex: '#6d8d7d' },
      { name: 'Blue Eucalyptus', hex: '#6a848a' },
      { name: 'Deep Pine', hex: '#3d5c4c' },
    ],
  },
  {
    type: 'fern',
    label: 'Garden Fern',
    defaultColor: '#5c7e5a',
    colors: [
      { name: 'Forest Fern', hex: '#5c7e5a' },
      { name: 'Spring Moss', hex: '#7d9e6b' },
      { name: 'Gilded Fern', hex: '#b89a56' },
    ],
  },
  {
    type: 'olive',
    label: 'Olive Branch',
    defaultColor: '#768868',
    colors: [
      { name: 'Olive Leaf', hex: '#768868' },
      { name: 'Muted Sage', hex: '#8e9e86' },
    ],
  },
  {
    type: 'ruscus',
    label: 'Italian Ruscus',
    defaultColor: '#4c6e56',
    colors: [
      { name: 'Deep Green', hex: '#4c6e56' },
      { name: 'Meadow Green', hex: '#6a8f6a' },
    ],
  },
  {
    type: 'wheat',
    label: 'Golden Wheat',
    defaultColor: '#cfa663',
    colors: [
      { name: 'Warm Wheat', hex: '#cfa663' },
      { name: 'Champagne Oat', hex: '#e3cca0' },
    ],
  },
];

export const WRAPPING_STYLES: Array<{
  id: WrappingStyle;
  label: string;
  defaultColor: string;
  accent: string;
  pattern?: string;
}> = [
  { id: 'blush-silk', label: 'Blush Silk', defaultColor: '#f3d8d9', accent: '#d8a6ab' },
  { id: 'french-newsprint', label: 'French Newsprint', defaultColor: '#eee6d8', accent: '#b7a994', pattern: 'text' },
  { id: 'kraft-vintage', label: 'Vintage Kraft', defaultColor: '#cbb092', accent: '#9e7f5e' },
  { id: 'sage-linen', label: 'Sage Linen', defaultColor: '#cdd9ce', accent: '#8ca692' },
  { id: 'burgundy-velvet', label: 'Burgundy Velvet', defaultColor: '#6d2a3d', accent: '#491826' },
  { id: 'ivory-organza', label: 'Ivory Organza', defaultColor: '#f9f5ee', accent: '#e3d6c4' },
  { id: 'navy-royal', label: 'Royal Navy', defaultColor: '#243652', accent: '#162338' },
  { id: 'lavender-lace', label: 'Lavender Lace', defaultColor: '#dfd3eb', accent: '#b49ec7' },
  { id: 'christmas-tartan', label: 'Winter Tartan', defaultColor: '#8e2d38', accent: '#2a4d3f', pattern: 'plaid' },
];

export const RIBBON_STYLES: Array<{
  id: RibbonStyle;
  label: string;
}> = [
  { id: 'satin-bow', label: 'Satin Bow' },
  { id: 'flowing-tails', label: 'Flowing Silk' },
  { id: 'twine-knot', label: 'Rustic Twine' },
  { id: 'wax-band', label: 'Wax-Sealed Band' },
  { id: 'lace-tie', label: 'Lace Tie' },
];

export const RIBBON_COLORS = [
  { name: 'Champagne Gold', hex: '#d8b574' },
  { name: 'Dusty Rose', hex: '#c87e8a' },
  { name: 'Deep Burgundy', hex: '#632638' },
  { name: 'Ivory Pearl', hex: '#f4ece1' },
  { name: 'Forest Sage', hex: '#4f6d59' },
  { name: 'Midnight Navy', hex: '#22334d' },
  { name: 'Soft Lavender', hex: '#a48ebe' },
  { name: 'Espresso Twine', hex: '#7b6149' },
];
