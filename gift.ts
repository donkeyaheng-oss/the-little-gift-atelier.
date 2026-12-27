export type OccasionId =
  | 'birthday'
  | 'christmas'
  | 'valentine'
  | 'anniversary'
  | 'friendship'
  | 'graduation'
  | 'mothers-day'
  | 'fathers-day'
  | 'get-well'
  | 'just-because'
  | 'appreciation'
  | 'im-sorry'
  | 'custom';

export type ParticleMotif =
  | 'petals'
  | 'snow'
  | 'hearts'
  | 'confetti'
  | 'butterflies'
  | 'stars'
  | 'daisies'
  | 'envelopes'
  | 'leaves'
  | 'balloons';

export type AtmosphereBackdrop =
  | 'ivory'
  | 'blush'
  | 'twilight'
  | 'forest'
  | 'champagne'
  | 'meadow'
  | 'navy'
  | 'sunset';

export interface CustomThemeSettings {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  surfaceTint: string;
  textColor: string;
  isDark: boolean;
  backdrop: AtmosphereBackdrop;
  particles: ParticleMotif[];
  particleDensity: 'soft' | 'lush' | 'abundant';
  glowEffect: 'candle' | 'sunlight' | 'moonlight' | 'none';
  showClouds: boolean;
  showLights: boolean;
  showEnvelopes: boolean;
}

export type FlowerType =
  | 'rose'
  | 'tulip'
  | 'sunflower'
  | 'peony'
  | 'hydrangea'
  | 'babys-breath'
  | 'daisy'
  | 'lily'
  | 'carnation'
  | 'cherry-blossom'
  | 'lavender'
  | 'orchid'
  | 'camellia'
  | 'anemone';

export type FoliageType =
  | 'eucalyptus'
  | 'fern'
  | 'olive'
  | 'ruscus'
  | 'wheat';

export type WrappingStyle =
  | 'blush-silk'
  | 'french-newsprint'
  | 'kraft-vintage'
  | 'sage-linen'
  | 'burgundy-velvet'
  | 'ivory-organza'
  | 'navy-royal'
  | 'lavender-lace'
  | 'christmas-tartan';

export type RibbonStyle =
  | 'satin-bow'
  | 'flowing-tails'
  | 'twine-knot'
  | 'wax-band'
  | 'lace-tie';

export interface BouquetItem {
  id: string;
  kind: 'flower' | 'foliage';
  type: FlowerType | FoliageType;
  color: string;
  x: number; // Normalized 0..600 coordinate space
  y: number; // Normalized 0..700 coordinate space
  scale: number; // 0.45..2.0
  rotation: number; // -180..180 degrees
  zIndex: number;
  flipped?: boolean;
}

export interface BouquetTag {
  enabled: boolean;
  text: string;
  subtext: string;
  color: string;
  textColor: string;
  rotation: number;
  offsetX: number;
  offsetY: number;
}

export interface BouquetConfig {
  items: BouquetItem[];
  wrapping: WrappingStyle;
  wrappingColor: string;
  ribbonStyle: RibbonStyle;
  ribbonColor: string;
  tag: BouquetTag;
  stemVisibility: boolean;
}

export type PaperStyle =
  | 'vintage-parchment'
  | 'antique-ivory'
  | 'soft-pink'
  | 'burgundy-romantic'
  | 'christmas-stationery'
  | 'floral-paper'
  | 'minimalist-white'
  | 'lavender-stationery'
  | 'custom';

export type LetterFont =
  | 'cormorant'
  | 'lora'
  | 'pinyon'
  | 'great-vibes'
  | 'dancing'
  | 'caveat';

export type WaxSealStyle =
  | 'crimson-heart'
  | 'gold-star'
  | 'rose-blush'
  | 'forest-pine'
  | 'burgundy-monogram'
  | 'lavender-moon';

export type LetterBorder =
  | 'double-gold'
  | 'floral-corners'
  | 'botanical-frame'
  | 'deckle-edge'
  | 'minimal-hairline'
  | 'none';

export type LetterDivider = 'flourish' | 'heart' | 'botanical' | 'stars' | 'line' | 'none';

export type StickerMotif =
  | 'heart'
  | 'rose'
  | 'star'
  | 'butterfly'
  | 'bow'
  | 'sparkle'
  | 'wax-dot'
  | 'flower'
  | 'ribbon'
  | 'note'
  | 'pine'
  | 'cap'
  | 'moon'
  | 'kiss';

export interface PlacedSticker {
  id: string;
  motif: StickerMotif;
  color: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  scale: number;
  rotation: number;
}

export interface LetterConfig {
  title: string;
  recipientName: string;
  closingText?: string;
  senderName: string;
  dateLabel: string;
  body: string;
  paperStyle: PaperStyle;
  customPaperColor: string;
  font: LetterFont;
  fontSize: number; // px
  textColor: string;
  alignment: 'left' | 'center' | 'right';
  border: LetterBorder;
  divider: LetterDivider;
  waxSeal: WaxSealStyle;
  waxInitial: string;
  envelopeColor: string;
  signatureText: string;
  signatureDataUrl: string | null;
  signatureStoragePath?: string;
  typewriterEffect: boolean;
  stickers: PlacedSticker[];
  stampLabel: string;
}

export type PhotoFrameStyle =
  | 'polaroid'
  | 'vintage-film'
  | 'floral'
  | 'romantic'
  | 'christmas'
  | 'minimalist'
  | 'scrapbook'
  | 'film-camera';

export type PhotoLayoutStyle =
  | 'polaroid-collage'
  | 'scrapbook-album'
  | 'film-strip'
  | 'gallery-grid'
  | 'floating-photos'
  | 'memory-timeline';

export type PhotoFilterPreset =
  | 'original'
  | 'warm-film'
  | 'soft-rose'
  | 'bw-classic'
  | 'golden-hour'
  | 'vintage-fade';

export interface PhotoItem {
  id: string;
  url: string;
  storagePath?: string;
  caption: string;
  date: string;
  note: string;
  frame: PhotoFrameStyle;
  filterPreset: PhotoFilterPreset;
  brightness: number; // 50..150
  contrast: number; // 50..150
  saturation: number; // 0..200
  zoom: number; // 1..2.2
  panX: number; // -50..50 %
  panY: number; // -50..50 %
  rotation: number; // -180..180 deg
  tilt: number; // decorative frame tilt -12..12 deg
  stickers: PlacedSticker[];
}

export interface PhotoGalleryConfig {
  heading: string;
  layout: PhotoLayoutStyle;
  photos: PhotoItem[];
}

export type MusicSourceType = 'builtin' | 'upload' | 'none';
export type BuiltinTrackId = 'lullaby' | 'waltz' | 'chimes';
export type MusicPlayerDesign = 'vinyl' | 'cassette' | 'glass-card' | 'minimal-bar';

export interface MusicConfig {
  sourceType: MusicSourceType;
  builtinTrack: BuiltinTrackId;
  audioUrl: string | null;
  storagePath?: string;
  title: string;
  artist: string;
  volume: number; // 0..1
  autoplay: boolean;
  playerDesign: MusicPlayerDesign;
  showVisualizer: boolean;
}

export type GiftBoxDesign =
  | 'classic-luxury'
  | 'romantic-heart'
  | 'vintage-parcel'
  | 'christmas-present'
  | 'floral-box'
  | 'minimalist-box';

export type GiftWrapPattern =
  | 'solid-silk'
  | 'pinstripe'
  | 'botanical-toile'
  | 'foil-dots'
  | 'tartan-plaid'
  | 'starry-foil';

export type GiftRibbonStyle =
  | 'classic-cross'
  | 'double-bow'
  | 'twine-wax'
  | 'sheer-organza';

export type OpeningAnimationStyle =
  | 'petal-rise'
  | 'confetti-burst'
  | 'starlight-float'
  | 'classic-lift';

export interface GiftBoxConfig {
  design: GiftBoxDesign;
  boxColor: string;
  lidColor: string;
  pattern: GiftWrapPattern;
  ribbonColor: string;
  ribbonStyle: GiftRibbonStyle;
  openingStyle: OpeningAnimationStyle;
  tagHeading: string;
  tagSubtext: string;
  introLine: string;
  stickers: StickerMotif[];
}

export interface GiftData {
  id?: string;
  title: string;
  occasion: OccasionId;
  customTheme: CustomThemeSettings;
  bouquet: BouquetConfig;
  letter: LetterConfig;
  gallery: PhotoGalleryConfig;
  music: MusicConfig;
  giftBox: GiftBoxConfig;
  createdAt?: string;
  updatedAt?: string;
}

export interface PublishedGiftMeta {
  id: string;
  url: string;
  editToken?: string;
  editUrl?: string;
  createdAt: string;
  updatedAt?: string;
}
