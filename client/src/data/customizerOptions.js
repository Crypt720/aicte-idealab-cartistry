export const FALLBACK_CUSTOMIZER_OPTIONS = {
  fabrics: [
    {
      id: 'katan-silk',
      name: 'Pure Katan Silk',
      origin: 'Varanasi',
      sheen: 'Lustrous two-ply mulberry drape',
      opacity: 1,
      price: 18500,
    },
    {
      id: 'tissue-organza',
      name: 'Tissue Organza',
      origin: 'Varanasi',
      sheen: 'Translucent architectural lightness',
      opacity: 0.88,
      price: 16200,
    },
    {
      id: 'chanderi-silk',
      name: 'Chanderi Silk Cotton',
      origin: 'Chanderi',
      sheen: 'Airy matte-luminous handloom',
      opacity: 0.94,
      price: 12800,
    },
    {
      id: 'kanchipuram-silk',
      name: 'Kanchipuram Mulberry',
      origin: 'Kanchipuram',
      sheen: 'Rich three-ply ceremonial weight',
      opacity: 1,
      price: 24000,
    },
    {
      id: 'tussar-silk',
      name: 'Wild Ghicha Tussar',
      origin: 'Bhagalpur',
      sheen: 'Organic textured mineral slub',
      opacity: 0.98,
      price: 11500,
    },
  ],
  colours: [
    { id: 'deep-wine', name: 'Deep Wine', hex: '#6B2438', shade: '#4E1727', priceDelta: 0 },
    { id: 'warm-ivory', name: 'Warm Ivory', hex: '#F0E9DC', shade: '#D9CEBC', priceDelta: 0 },
    { id: 'warm-sand', name: 'Warm Sand', hex: '#D8C7B2', shade: '#BDA990', priceDelta: 0 },
    { id: 'espresso-charcoal', name: 'Espresso Charcoal', hex: '#352B28', shade: '#211A18', priceDelta: 800 },
    { id: 'antique-champagne', name: 'Antique Champagne', hex: '#C8B088', shade: '#AA9066', priceDelta: 1200 },
    { id: 'sage-celadon', name: 'Muted Sage', hex: '#697261', shade: '#4E5747', priceDelta: 600 },
    { id: 'rosewood-blush', name: 'Muted Rosewood', hex: '#9E616B', shade: '#7E4750', priceDelta: 600 },
  ],
  borders: [
    {
      id: 'minimal-selvedge',
      name: 'Minimal Gold Selvedge',
      width: 'narrow',
      hex: '#B99A69',
      pattern: 'selvedge',
      note: '1-inch understated woven line',
      priceDelta: 1800,
    },
    {
      id: 'zari-temple',
      name: 'Temple Zari Border',
      width: 'medium',
      hex: '#B99A69',
      pattern: 'temple',
      note: '2.5-inch geometric spire motif',
      priceDelta: 4200,
    },
    {
      id: 'korvai-broad',
      name: 'Broad Korvai Heirloom',
      width: 'broad',
      hex: '#C5A673',
      pattern: 'korvai',
      note: '4-inch three-shuttle zari band',
      priceDelta: 7500,
    },
    {
      id: 'narali-classic',
      name: 'Yeola Narali Weave',
      width: 'medium',
      hex: '#C29F68',
      pattern: 'narali',
      note: 'Oblique square tapestry edge',
      priceDelta: 6200,
    },
    {
      id: 'espresso-piping',
      name: 'Espresso Contrast Edge',
      width: 'narrow',
      hex: '#3A2E2A',
      pattern: 'selvedge',
      note: 'Modern matte-dark selvedge',
      priceDelta: 1400,
    },
  ],
  works: [
    {
      id: 'clean-body',
      name: 'Clean Architectural Body',
      pattern: 'none',
      note: 'Unadorned drape highlighting pure silk lustre',
      priceDelta: 0,
    },
    {
      id: 'kadwa-buti',
      name: 'Kadwa Woven Buti',
      pattern: 'buti',
      note: 'Hand-interlocked floral dots across the field',
      priceDelta: 5800,
    },
    {
      id: 'geometric-buti',
      name: 'Geometric Diamond Buti',
      pattern: 'diamond',
      note: 'Spaced architectural diamonds in antique zari',
      priceDelta: 4100,
    },
    {
      id: 'subtle-shimmer',
      name: 'Tissue Diagonal Jaal',
      pattern: 'jaal',
      note: 'Delicate tonal lattice woven through the body',
      priceDelta: 6900,
    },
  ],
  pallus: [
    {
      id: 'tassel-minimal',
      name: 'Minimal Striped & Hand-Knotted',
      style: 'minimal',
      note: 'Fine zari bands with raw-silk tassels',
      priceDelta: 1500,
    },
    {
      id: 'striped-tissue',
      name: 'Architectural Tissue Bands',
      style: 'bands',
      note: 'Graduated metallic stripes along the drape',
      priceDelta: 3400,
    },
    {
      id: 'heritage-zari',
      name: 'Grand Heritage Zari Pallu',
      style: 'grand',
      note: 'Dense kadwa woven endpiece for formal impact',
      priceDelta: 7200,
    },
    {
      id: 'tapestry-pallu',
      name: 'Tapestry Geometric Pallu',
      style: 'tapestry',
      note: 'Reversible hand-interlocked heirloom motifs',
      priceDelta: 8800,
    },
  ],
  blouses: [
    {
      id: 'elbow-minimal',
      name: 'Matching Silk · Elbow Sleeve',
      hexOverride: null,
      neckline: 'boat',
      note: 'Tailored boat-neck bodice in saree colour',
      priceDelta: 2200,
    },
    {
      id: 'contrast-wine',
      name: 'Deep Wine Silk · Contrast',
      hexOverride: '#6B2438',
      neckline: 'square',
      note: 'Deep wine raw-silk bodice with gold cuff',
      priceDelta: 2900,
    },
    {
      id: 'sleeveless-sculpted',
      name: 'Ivory Raw Silk · Sleeveless',
      hexOverride: '#EFE7DA',
      neckline: 'scoop',
      note: 'Clean contemporary sleeveless silhouette',
      priceDelta: 2500,
    },
    {
      id: 'square-structured',
      name: 'Espresso Velvet · Square Neck',
      hexOverride: '#2F2623',
      neckline: 'square',
      note: 'Structured evening blouse in roasted espresso',
      priceDelta: 3600,
    },
    {
      id: 'tailored-collar',
      name: 'Sand Linen-Silk · Collar',
      hexOverride: '#D8C7B2',
      neckline: 'collar',
      note: 'Modern mandarin-collar daytime drape',
      priceDelta: 2700,
    },
  ],
};

export const DEFAULT_CUSTOM_CONFIG = {
  fabricId: 'katan-silk',
  colourId: 'deep-wine',
  borderId: 'zari-temple',
  workId: 'kadwa-buti',
  palluId: 'heritage-zari',
  blouseId: 'elbow-minimal',
};

export function resolveCustomDesign(options, config) {
  const findOrFirst = (list, id) => list.find((x) => x.id === id) || list[0];

  const fabric = findOrFirst(options.fabrics, config.fabricId);
  const colour = findOrFirst(options.colours, config.colourId);
  const border = findOrFirst(options.borders, config.borderId);
  const work = findOrFirst(options.works, config.workId);
  const pallu = findOrFirst(options.pallus, config.palluId);
  const blouse = findOrFirst(options.blouses, config.blouseId);

  const estimatedPrice =
    fabric.price +
    colour.priceDelta +
    border.priceDelta +
    work.priceDelta +
    pallu.priceDelta +
    blouse.priceDelta;

  return {
    fabric,
    colour,
    border,
    work,
    pallu,
    blouse,
    estimatedPrice,
  };
}
