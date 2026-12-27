import type { GiftData, OccasionId } from '../types/gift';
import { OCCASION_THEMES } from './themes';

export function createStarterGift(occasion: OccasionId = 'valentine'): GiftData {
  const theme = OCCASION_THEMES[occasion] || OCCASION_THEMES.valentine;

  return {
    title: `${theme.label} Surprise`,
    occasion,
    customTheme: {
      name: theme.label,
      primaryColor: theme.primaryColor,
      secondaryColor: theme.secondaryColor,
      accentColor: theme.accentColor,
      surfaceTint: theme.surfaceTint,
      textColor: theme.textColor,
      isDark: theme.isDark,
      backdrop: theme.backdrop,
      particles: [...theme.particles],
      particleDensity: theme.particleDensity,
      glowEffect: theme.glowEffect,
      showClouds: theme.showClouds,
      showLights: theme.showLights,
      showEnvelopes: theme.showEnvelopes,
    },
    bouquet: {
      wrapping:
        occasion === 'christmas'
          ? 'christmas-tartan'
          : occasion === 'anniversary'
          ? 'burgundy-velvet'
          : occasion === 'graduation'
          ? 'navy-royal'
          : occasion === 'friendship'
          ? 'sage-linen'
          : 'blush-silk',
      wrappingColor: theme.recommendedWrap,
      ribbonStyle: occasion === 'fathers-day' ? 'twine-knot' : 'satin-bow',
      ribbonColor: theme.recommendedRibbon,
      stemVisibility: true,
      tag: {
        enabled: true,
        text: 'For You',
        subtext: theme.label,
        color: '#fcf7ef',
        textColor: '#3a2229',
        rotation: -6,
        offsetX: 0,
        offsetY: 0,
      },
      items: [
        { id: 's1', kind: 'foliage', type: 'eucalyptus', color: '#6d8d7d', x: 205, y: 245, scale: 1.25, rotation: -32, zIndex: 1 },
        { id: 's2', kind: 'foliage', type: 'eucalyptus', color: '#6d8d7d', x: 398, y: 242, scale: 1.25, rotation: 30, zIndex: 2 },
        { id: 's3', kind: 'foliage', type: 'fern', color: '#5c7e5a', x: 298, y: 210, scale: 1.18, rotation: -2, zIndex: 3 },
        { id: 's4', kind: 'flower', type: 'peony', color: occasion === 'christmas' ? '#f9f2ec' : '#eab3bf', x: 248, y: 262, scale: 1.28, rotation: -12, zIndex: 5 },
        { id: 's5', kind: 'flower', type: 'rose', color: occasion === 'friendship' ? '#dfae56' : occasion === 'graduation' ? '#f7efe3' : '#9e263c', x: 344, y: 258, scale: 1.16, rotation: 10, zIndex: 6 },
        { id: 's6', kind: 'flower', type: 'rose', color: '#e598a6', x: 298, y: 312, scale: 1.22, rotation: -4, zIndex: 8 },
        { id: 's7', kind: 'flower', type: 'babys-breath', color: '#f7f3ed', x: 212, y: 296, scale: 1.0, rotation: -18, zIndex: 7 },
        { id: 's8', kind: 'flower', type: 'babys-breath', color: '#f7f3ed', x: 386, y: 292, scale: 1.0, rotation: 16, zIndex: 7 },
        { id: 's9', kind: 'flower', type: 'tulip', color: '#f5efe6', x: 296, y: 215, scale: 1.05, rotation: 4, zIndex: 4 },
      ],
    },
    letter: {
      title: `A Little ${theme.label} Note`,
      recipientName: '',
      closingText:
        occasion === 'friendship'
          ? 'Your friend,'
          : occasion === 'graduation' || occasion === 'appreciation' || occasion === 'fathers-day'
          ? 'Forever grateful,'
          : occasion === 'get-well'
          ? 'With warm hugs,'
          : occasion === 'christmas' || occasion === 'birthday'
          ? 'Best wishes,'
          : occasion === 'im-sorry'
          ? 'Sincerely,'
          : occasion === 'just-because'
          ? 'Always here for you,'
          : 'With love,',
      senderName: '',
      dateLabel: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      body: 'I gathered a small bouquet of your favorite calm and wrote this note so you could keep a quiet piece of this day wherever you go.\n\nThank you for filling ordinary moments with warmth, laughter, and meaning. Every little detail here was arranged with you in mind.',
      paperStyle:
        occasion === 'christmas'
          ? 'christmas-stationery'
          : occasion === 'anniversary'
          ? 'burgundy-romantic'
          : occasion === 'mothers-day'
          ? 'lavender-stationery'
          : 'vintage-parchment',
      customPaperColor: '#faf4ec',
      font: 'cormorant',
      fontSize: 19,
      textColor: occasion === 'anniversary' ? '#f8efe2' : '#3d2a1c',
      alignment: 'left',
      border: 'double-gold',
      divider: 'flourish',
      waxSeal:
        occasion === 'christmas'
          ? 'forest-pine'
          : occasion === 'anniversary'
          ? 'gold-star'
          : occasion === 'mothers-day'
          ? 'lavender-moon'
          : 'crimson-heart',
      waxInitial: 'A',
      envelopeColor: occasion === 'christmas' ? '#244238' : occasion === 'anniversary' ? '#632638' : '#f2dfd5',
      signatureText: '',
      signatureDataUrl: null,
      typewriterEffect: false,
      stickers: [],
      stampLabel: 'AIR MAIL',
    },
    gallery: {
      heading: 'Moments Worth Keeping',
      layout: 'polaroid-collage',
      photos: [],
    },
    music: {
      sourceType: 'builtin',
      builtinTrack: occasion === 'christmas' ? 'chimes' : occasion === 'anniversary' ? 'waltz' : 'lullaby',
      audioUrl: null,
      title:
        occasion === 'christmas'
          ? 'Starlight Garden Chimes'
          : occasion === 'anniversary'
          ? 'Evening Waltz in Rose'
          : 'Music Box Lullaby',
      artist: 'Atelier Celesta',
      volume: 0.6,
      autoplay: false,
      playerDesign: 'vinyl',
      showVisualizer: true,
    },
    giftBox: {
      design:
        occasion === 'christmas'
          ? 'christmas-present'
          : occasion === 'valentine'
          ? 'romantic-heart'
          : occasion === 'anniversary'
          ? 'classic-luxury'
          : 'floral-box',
      boxColor: theme.recommendedBox,
      lidColor: occasion === 'christmas' ? '#1e4237' : theme.recommendedBox,
      pattern: occasion === 'christmas' ? 'tartan-plaid' : occasion === 'anniversary' ? 'foil-dots' : 'solid-silk',
      ribbonColor: theme.recommendedRibbon,
      ribbonStyle: 'classic-cross',
      openingStyle: occasion === 'birthday' || occasion === 'graduation' ? 'confetti-burst' : occasion === 'christmas' ? 'starlight-float' : 'petal-rise',
      tagHeading: 'For Someone Dear',
      tagSubtext: 'Tap to open gently',
      introLine: 'A little keepsake was wrapped especially for you.',
      stickers: occasion === 'christmas' ? ['star', 'pine'] : ['heart', 'sparkle'],
    },
  };
}

export const FEATURED_GIFTS: Array<{
  id: string;
  subtitle: string;
  previewImage: string;
  gift: GiftData;
}> = [
  {
    id: 'sample-valentine',
    subtitle: "Valentine's Day · Rose Bouquet & Wax-Sealed Letter",
    previewImage: '/assets/aistudio/1798317450626_acba5918.jpg',
    gift: {
      ...createStarterGift('valentine'),
      id: 'sample-valentine',
      title: 'Velvet Morning for Clara',
      bouquet: {
        wrapping: 'blush-silk',
        wrappingColor: '#f3d8d9',
        ribbonStyle: 'flowing-tails',
        ribbonColor: '#8d2a3d',
        stemVisibility: true,
        tag: { enabled: true, text: 'My Clara', subtext: 'Always & gently', color: '#fcf8f2', textColor: '#4e1f2c', rotation: -5, offsetX: 0, offsetY: 0 },
        items: [
          { id: 'v1', kind: 'foliage', type: 'eucalyptus', color: '#6d8d7d', x: 196, y: 242, scale: 1.32, rotation: -34, zIndex: 1 },
          { id: 'v2', kind: 'foliage', type: 'eucalyptus', color: '#6d8d7d', x: 404, y: 246, scale: 1.3, rotation: 32, zIndex: 2 },
          { id: 'v3', kind: 'foliage', type: 'ruscus', color: '#4c6e56', x: 300, y: 198, scale: 1.15, rotation: 0, zIndex: 3 },
          { id: 'v4', kind: 'flower', type: 'peony', color: '#eab3bf', x: 242, y: 256, scale: 1.36, rotation: -12, zIndex: 5 },
          { id: 'v5', kind: 'flower', type: 'peony', color: '#f9f2ec', x: 356, y: 250, scale: 1.3, rotation: 14, zIndex: 6 },
          { id: 'v6', kind: 'flower', type: 'rose', color: '#9e263c', x: 300, y: 298, scale: 1.3, rotation: 2, zIndex: 9 },
          { id: 'v7', kind: 'flower', type: 'rose', color: '#c87385', x: 222, y: 318, scale: 1.08, rotation: -16, zIndex: 8 },
          { id: 'v8', kind: 'flower', type: 'rose', color: '#9e263c', x: 378, y: 318, scale: 1.08, rotation: 16, zIndex: 8 },
          { id: 'v9', kind: 'flower', type: 'babys-breath', color: '#f7f3ed', x: 274, y: 214, scale: 1.08, rotation: -8, zIndex: 4 },
          { id: 'v10', kind: 'flower', type: 'anemone', color: '#f5efe8', x: 332, y: 212, scale: 0.96, rotation: 10, zIndex: 7 },
        ],
      },
      letter: {
        ...createStarterGift('valentine').letter,
        title: 'Still My Favorite Quiet',
        recipientName: 'Clara',
        closingText: 'With affection,',
        senderName: 'Julian',
        dateLabel: 'February 14, 2026',
        body: 'You turn hurried mornings into something I want to linger inside.\n\nIf I could fold up the light on our kitchen table, the laugh you hide behind your teacup, and every small kindness you offer without thinking, I would tie them all inside this ribbon for you.\n\nThank you for making love feel both extraordinary and completely like home.',
        paperStyle: 'soft-pink',
        textColor: '#4a2631',
        signatureText: 'Julian',
        waxInitial: 'J',
      },
      gallery: {
        heading: 'Collected Afternoons',
        layout: 'polaroid-collage',
        photos: [
          {
            id: 'vp1',
            url: '/assets/aistudio/1798317450626_acba5918.jpg',
            caption: 'Pink roses by the window',
            date: 'May 2026',
            note: 'The morning the peonies finally opened.',
            frame: 'polaroid',
            filterPreset: 'soft-rose',
            brightness: 102,
            contrast: 100,
            saturation: 104,
            zoom: 1.02,
            panX: 0,
            panY: 0,
            rotation: 0,
            tilt: -2.5,
            stickers: [],
          },
          {
            id: 'vp2',
            url: '/assets/aistudio/1798312931667_5c932b35.jpg',
            caption: 'Our handwritten notes',
            date: 'Autumn 2026',
            note: 'Every letter saved in the wooden box.',
            frame: 'scrapbook',
            filterPreset: 'warm-film',
            brightness: 100,
            contrast: 102,
            saturation: 100,
            zoom: 1.05,
            panX: 0,
            panY: 0,
            rotation: 0,
            tilt: 2.2,
            stickers: [],
          },
        ],
      },
      giftBox: {
        ...createStarterGift('valentine').giftBox,
        tagHeading: 'For Clara',
        tagSubtext: 'With all my heart',
      },
    },
  },
  {
    id: 'sample-christmas',
    subtitle: 'Christmas · Snowlit Pine Forest & Starry Chimes',
    previewImage: '/assets/aistudio/1798315967142_0fb6c8d5.jpg',
    gift: {
      ...createStarterGift('christmas'),
      id: 'sample-christmas',
      title: 'Under the Winter Stars',
      bouquet: {
        wrapping: 'christmas-tartan',
        wrappingColor: '#8e2d38',
        ribbonStyle: 'wax-band',
        ribbonColor: '#e5c176',
        stemVisibility: true,
        tag: { enabled: true, text: 'Merry & Bright', subtext: 'Winter 2026', color: '#f9f2e4', textColor: '#3f1e20', rotation: -4, offsetX: 0, offsetY: 0 },
        items: [
          { id: 'c1', kind: 'foliage', type: 'fern', color: '#3d5c4c', x: 205, y: 245, scale: 1.32, rotation: -30, zIndex: 1 },
          { id: 'c2', kind: 'foliage', type: 'fern', color: '#3d5c4c', x: 392, y: 245, scale: 1.3, rotation: 30, zIndex: 2 },
          { id: 'c3', kind: 'foliage', type: 'wheat', color: '#cfa663', x: 300, y: 205, scale: 1.15, rotation: 2, zIndex: 3 },
          { id: 'c4', kind: 'flower', type: 'camellia', color: '#9e2e43', x: 256, y: 274, scale: 1.24, rotation: -10, zIndex: 5 },
          { id: 'c5', kind: 'flower', type: 'camellia', color: '#faf4ee', x: 344, y: 266, scale: 1.22, rotation: 8, zIndex: 6 },
          { id: 'c6', kind: 'flower', type: 'rose', color: '#9e263c', x: 300, y: 310, scale: 1.28, rotation: -2, zIndex: 8 },
          { id: 'c7', kind: 'flower', type: 'babys-breath', color: '#f7f3ed', x: 230, y: 224, scale: 1.05, rotation: -14, zIndex: 4 },
          { id: 'c8', kind: 'flower', type: 'babys-breath', color: '#f7f3ed', x: 368, y: 226, scale: 1.05, rotation: 14, zIndex: 4 },
        ],
      },
      letter: {
        ...createStarterGift('christmas').letter,
        title: 'Warmth Across the Miles',
        recipientName: 'Sophie',
        closingText: 'With warm hugs,',
        senderName: 'Elena & Sam',
        dateLabel: 'December 25, 2026',
        body: 'Even when snow falls on different rooftops this December, we are sending you a little box of firelight, pine boughs, and music box chimes.\n\nMay your holiday table be loud with good stories, slow cocoa mornings, and stars clear enough to wish on.',
        paperStyle: 'christmas-stationery',
        signatureText: 'Elena & Sam',
        waxSeal: 'forest-pine',
        waxInitial: 'E',
      },
      gallery: {
        heading: 'Winter Keepsakes',
        layout: 'scrapbook-album',
        photos: [
          {
            id: 'cp1',
            url: '/assets/aistudio/1798315967142_0fb6c8d5.jpg',
            caption: 'Eve under the pines',
            date: 'December 2026',
            note: 'Save a seat by the hearth.',
            frame: 'christmas',
            filterPreset: 'golden-hour',
            brightness: 102,
            contrast: 104,
            saturation: 106,
            zoom: 1,
            panX: 0,
            panY: 0,
            rotation: 0,
            tilt: -1.8,
            stickers: [],
          },
        ],
      },
      giftBox: {
        ...createStarterGift('christmas').giftBox,
        tagHeading: 'For Sophie',
        tagSubtext: 'Open by the tree',
      },
    },
  },
  {
    id: 'sample-anniversary',
    subtitle: 'Anniversary · Burgundy Velvet & Evening Waltz',
    previewImage: '/assets/aistudio/1798312931667_5c932b35.jpg',
    gift: {
      ...createStarterGift('anniversary'),
      id: 'sample-anniversary',
      title: 'Five Golden Years',
      bouquet: {
        wrapping: 'burgundy-velvet',
        wrappingColor: '#582032',
        ribbonStyle: 'satin-bow',
        ribbonColor: '#dfbb77',
        stemVisibility: true,
        tag: { enabled: true, text: 'Five Years', subtext: 'Still choosing you', color: '#f8efe0', textColor: '#4c1a2a', rotation: 4, offsetX: 0, offsetY: 0 },
        items: [
          { id: 'a1', kind: 'foliage', type: 'olive', color: '#768868', x: 205, y: 245, scale: 1.25, rotation: -28, zIndex: 1 },
          { id: 'a2', kind: 'foliage', type: 'olive', color: '#768868', x: 396, y: 245, scale: 1.25, rotation: 28, zIndex: 2 },
          { id: 'a3', kind: 'flower', type: 'rose', color: '#dfae56', x: 298, y: 238, scale: 1.22, rotation: -4, zIndex: 4 },
          { id: 'a4', kind: 'flower', type: 'rose', color: '#9e263c', x: 246, y: 284, scale: 1.25, rotation: -12, zIndex: 6 },
          { id: 'a5', kind: 'flower', type: 'rose', color: '#9e263c', x: 350, y: 282, scale: 1.25, rotation: 10, zIndex: 6 },
          { id: 'a6', kind: 'flower', type: 'orchid', color: '#ebd59b', x: 298, y: 312, scale: 1.15, rotation: 0, zIndex: 8 },
          { id: 'a7', kind: 'flower', type: 'lily', color: '#f7f1e8', x: 224, y: 222, scale: 1.0, rotation: -18, zIndex: 5 },
          { id: 'a8', kind: 'flower', type: 'lily', color: '#f7f1e8', x: 374, y: 224, scale: 1.0, rotation: 18, zIndex: 5 },
        ],
      },
      letter: {
        ...createStarterGift('anniversary').letter,
        title: 'To Our Fifth Chapter',
        recipientName: 'Marcus',
        closingText: 'Love always,',
        senderName: 'Nadia',
        dateLabel: 'October 12, 2026',
        body: 'Five years ago we left a dinner table laughing into the rain, and somehow every season since has felt warmer.\n\nThank you for your patience, your steady optimism, and the way you still remember how I take my coffee. Here is to the quiet ordinary days and the grand adventures waiting ahead.',
        paperStyle: 'burgundy-romantic',
        textColor: '#f8efe2',
        signatureText: 'Nadia',
        waxSeal: 'gold-star',
        waxInitial: 'N',
      },
      gallery: {
        heading: 'Five Years in Frames',
        layout: 'memory-timeline',
        photos: [
          {
            id: 'ap1',
            url: '/assets/aistudio/1798312931667_5c932b35.jpg',
            caption: 'Our vow notebook',
            date: 'Year One',
            note: 'Still my favorite heirloom.',
            frame: 'romantic',
            filterPreset: 'warm-film',
            brightness: 100,
            contrast: 105,
            saturation: 98,
            zoom: 1,
            panX: 0,
            panY: 0,
            rotation: 0,
            tilt: 0,
            stickers: [],
          },
          {
            id: 'ap2',
            url: '/assets/aistudio/1798317352821_08dc8eba.jpg',
            caption: 'Moonlight promises',
            date: 'Year Five',
            note: 'To fifty more autumns.',
            frame: 'vintage-film',
            filterPreset: 'golden-hour',
            brightness: 102,
            contrast: 102,
            saturation: 100,
            zoom: 1,
            panX: 0,
            panY: 0,
            rotation: 0,
            tilt: 0,
            stickers: [],
          },
        ],
      },
      giftBox: {
        ...createStarterGift('anniversary').giftBox,
        tagHeading: 'For Marcus',
        tagSubtext: 'Happy 5th Anniversary',
      },
    },
  },
  {
    id: 'sample-just-because',
    subtitle: 'Just Because · Fairy Garden Lanterns & Butterflies',
    previewImage: '/assets/aistudio/1798317351205_1f730b46.jpg',
    gift: {
      ...createStarterGift('just-because'),
      id: 'sample-just-because',
      title: 'A Little Garden of Light',
      bouquet: {
        wrapping: 'lavender-lace',
        wrappingColor: '#dfd3eb',
        ribbonStyle: 'lace-tie',
        ribbonColor: '#e6c893',
        stemVisibility: true,
        tag: { enabled: true, text: 'Thinking of You', subtext: 'Just because', color: '#fdf8f5', textColor: '#4c324a', rotation: -5, offsetX: 0, offsetY: 0 },
        items: [
          { id: 'j1', kind: 'foliage', type: 'eucalyptus', color: '#6a848a', x: 205, y: 245, scale: 1.24, rotation: -30, zIndex: 1 },
          { id: 'j2', kind: 'foliage', type: 'eucalyptus', color: '#6a848a', x: 395, y: 245, scale: 1.24, rotation: 30, zIndex: 2 },
          { id: 'j3', kind: 'flower', type: 'lavender', color: '#967eb8', x: 244, y: 214, scale: 1.15, rotation: -16, zIndex: 3 },
          { id: 'j4', kind: 'flower', type: 'lavender', color: '#b6a1d1', x: 356, y: 214, scale: 1.15, rotation: 16, zIndex: 3 },
          { id: 'j5', kind: 'flower', type: 'hydrangea', color: '#bfb0db', x: 256, y: 274, scale: 1.24, rotation: -6, zIndex: 5 },
          { id: 'j6', kind: 'flower', type: 'cherry-blossom', color: '#f6cad4', x: 344, y: 266, scale: 1.22, rotation: 10, zIndex: 6 },
          { id: 'j7', kind: 'flower', type: 'daisy', color: '#fbf7ef', x: 300, y: 312, scale: 1.12, rotation: 0, zIndex: 8 },
          { id: 'j8', kind: 'flower', type: 'sunflower', color: '#efd16d', x: 300, y: 238, scale: 0.98, rotation: 4, zIndex: 7 },
        ],
      },
      letter: {
        ...createStarterGift('just-because').letter,
        title: 'For No Reason at All',
        recipientName: 'Maya',
        closingText: 'Your friend,',
        senderName: 'Hannah',
        body: 'I walked past a corner flower shop today and immediately thought of you.\n\nNo birthday, no holiday — just a gentle reminder that your friendship makes this loud world feel soft, bright, and endlessly kind.',
        paperStyle: 'floral-paper',
        signatureText: 'Hannah',
        waxSeal: 'lavender-moon',
        waxInitial: 'H',
      },
      gallery: {
        heading: 'Little Sparks of Joy',
        layout: 'floating-photos',
        photos: [
          {
            id: 'jp1',
            url: '/assets/aistudio/1798317351205_1f730b46.jpg',
            caption: 'Lantern garden',
            date: 'Summer 2026',
            note: 'Saving a little sunlight for you.',
            frame: 'floral',
            filterPreset: 'soft-rose',
            brightness: 102,
            contrast: 100,
            saturation: 104,
            zoom: 1,
            panX: 0,
            panY: 0,
            rotation: 0,
            tilt: 2,
            stickers: [],
          },
        ],
      },
      giftBox: {
        ...createStarterGift('just-because').giftBox,
        design: 'floral-box',
        boxColor: '#dfd3eb',
        lidColor: '#ece4f5',
        ribbonColor: '#e6c893',
        tagHeading: 'For Maya',
        tagSubtext: 'Just because',
      },
    },
  },
];
