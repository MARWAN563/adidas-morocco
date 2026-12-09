export type ProductCategory = 'Originals' | 'Running' | 'Football' | 'Terrazza';

export type CityId = 'casablanca' | 'marrakech' | 'rabat' | 'tangier';

export type ArchitecturalMotif = 'art-deco' | 'zellige' | 'kasbah' | 'strait';

export interface Product {
  id: string;
  name: string;
  priceMad: number;
  priceFormatted: string;
  category: ProductCategory;
  cityId: CityId;
  cityTag: string;
  citySpecialCraft: string;
  isCityExclusive?: boolean;
  categoryColorClass: string;
  description: string;
  details: string;
  materials: string[];
  accentColors: [string, string, string];
  sizes: number[];
  image: string;
  alt: string;
  badge: string;
}

export interface CityCultureTheme {
  id: CityId;
  cityName: string;
  arabicTitle: string;
  culturalSubtitle: string;
  culturalStory: string;
  architecturalMotif: ArchitecturalMotif;
  heroBgHex: string;
  primaryHex: string;
  secondaryHex: string;
  tertiaryHex: string;
  surfaceTintHex: string;
  cardTintHex: string;
  darkAccentHex: string;
  onPrimaryHex: string;
  swatchNames: [string, string, string];
  landmarks: string[];
  heroHeadline: string;
  recommendedProductId: string;
  towerName: string;
  towerImage: string;
  towerAlt: string;
  riadImage: string;
  riadAlt: string;
}

export interface StoreLocation {
  id: CityId;
  cityLabel: string;
  badge: string;
  name: string;
  address: string;
  hours: string;
  coordinates: string;
  latLng: { lat: number; lng: number };
  zoomLevel: number;
  services: string[];
}

export interface ExperienceZone {
  id: string;
  title: string;
  icon: 'customization' | 'run-lab' | 'heritage';
  description: string;
  schedule: string;
  highlight: string;
}

export type StockMatrix = Record<string, Record<CityId, Record<number, number>>>;

export interface StockMovementEvent {
  id: string;
  timestamp: string;
  type: 'checkout' | 'transfer' | 'restock' | 'reserve';
  summary: string;
  cityId: CityId;
  productId: string;
  size: number;
  delta: number;
}

export const HERO_SNEAKER_IMAGE = '/src/assets/images/hero_sneaker_1796742499320.jpg';
export const STORE_RIAD_IMAGE = '/src/assets/images/store_riad_interior_1796742501827.jpg';

export const MOROCCO_OVERVIEW_CAMERA = {
  center: { lat: 33.45, lng: -6.9 },
  zoom: 6,
};

export const LACE_DYE_OPTIONS = [
  { id: 'majorelle', name: 'Majorelle Cobalt', hex: '#3247C6' },
  { id: 'ochre', name: 'Koutoubia Ochre', hex: '#C44D28' },
  { id: 'cedar', name: 'Imperial Cedar', hex: '#226B4D' },
  { id: 'strait', name: 'Strait Teal', hex: '#13949E' },
  { id: 'brass', name: 'Art Deco Brass', hex: '#D4A843' },
] as const;

export const CITY_CULTURES: Record<CityId, CityCultureTheme> = {
  casablanca: {
    id: 'casablanca',
    cityName: 'Casablanca',
    arabicTitle: 'الدار البيضاء',
    culturalSubtitle: 'Hassan II Minaret, Atlantic Deco & Brass',
    culturalStory:
      'Defined by the soaring 210m Hassan II Mosque minaret over the Atlantic surf, 1930s White City Art Deco colonnades, and high-tempo Corniche run culture.',
    architecturalMotif: 'art-deco',
    heroBgHex: '#0A1624',
    primaryHex: '#1D5B9E',
    secondaryHex: '#D4A843',
    tertiaryHex: '#2E475D',
    surfaceTintHex: '#F4F7FB',
    cardTintHex: '#E3ECF6',
    darkAccentHex: '#0F233A',
    onPrimaryHex: '#FFFFFF',
    swatchNames: ['Atlantic Cobalt', 'Art Deco Brass', 'Hassan Marble'],
    landmarks: ['Hassan II Minaret', "Boulevard d'Anfa", 'Place Mohammed V'],
    heroHeadline: 'Built for the streets of Casablanca.',
    recommendedProductId: 'nmd-casablanca',
    towerName: 'Hassan II Mosque Minaret',
    towerImage: '/src/assets/images/city_casablanca_tower_1796745628960.jpg',
    towerAlt:
      'Hassan II Mosque minaret tower overlooking the Atlantic promenade and white Art Deco colonnades in Casablanca',
    riadImage: '/src/assets/images/city_casablanca_tower_1796745628960.jpg',
    riadAlt: 'Casablanca oceanfront architectural promenade beside Hassan II minaret',
  },
  marrakech: {
    id: 'marrakech',
    cityName: 'Marrakech',
    arabicTitle: 'مراكش الحمراء',
    culturalSubtitle: 'Koutoubia Tower, Ochre Riad & Majorelle Blue',
    culturalStory:
      'Rooted in the 12th-century sandstone Koutoubia minaret, sun-baked terracotta ramparts, Fez-glazed 8-point zellige mosaics, and saturated Jardin Majorelle cobalt.',
    architecturalMotif: 'zellige',
    heroBgHex: '#210E09',
    primaryHex: '#C44D28',
    secondaryHex: '#3247C6',
    tertiaryHex: '#D4962A',
    surfaceTintHex: '#FBF3EB',
    cardTintHex: '#F2DECD',
    darkAccentHex: '#36170F',
    onPrimaryHex: '#FFFFFF',
    swatchNames: ['Koutoubia Terracotta', 'Majorelle Cobalt', 'Medina Saffron'],
    landmarks: ['Koutoubia Minaret', 'Jardin Majorelle', 'Gueliz Avenue'],
    heroHeadline: 'Crafted for the red walls of Marrakech.',
    recommendedProductId: 'ozweego-marrakech',
    towerName: 'Koutoubia Mosque Tower',
    towerImage: '/src/assets/images/city_marrakech_tower_1796745629777.jpg',
    towerAlt:
      'Sandstone Koutoubia Mosque minaret tower rising above terracotta Marrakech ramparts and Majorelle blue walls',
    riadImage: '/src/assets/images/store_riad_interior_1796742501827.jpg',
    riadAlt: 'Modern Marrakech riad sneaker gallery interior with Moorish courtyard arches',
  },
  rabat: {
    id: 'rabat',
    cityName: 'Rabat',
    arabicTitle: 'الرباط',
    culturalSubtitle: 'Hassan Tower, Imperial Cedar & Kasbah Blue',
    culturalStory:
      'Inspired by the monumental red-sandstone Hassan Tower, calm Bou Regreg river terraces, Andalusian cedar gardens, and the blue-washed Kasbah des Oudayas.',
    architecturalMotif: 'kasbah',
    heroBgHex: '#0B1B15',
    primaryHex: '#226B4D',
    secondaryHex: '#C87A3E',
    tertiaryHex: '#2B5D8F',
    surfaceTintHex: '#F2F7F4',
    cardTintHex: '#DCECE2',
    darkAccentHex: '#122E23',
    onPrimaryHex: '#FFFFFF',
    swatchNames: ['Imperial Cedar', 'Hassan Sandstone', 'Oudayas Blue'],
    landmarks: ['Hassan Tower', 'Kasbah des Oudayas', 'Agdal Gardens'],
    heroHeadline: 'Tailored for the towers of Rabat.',
    recommendedProductId: '4dfwd-rabat',
    towerName: 'Hassan Tower & Oudayas',
    towerImage: '/src/assets/images/city_rabat_tower_1796745631222.jpg',
    towerAlt:
      'Monumental red sandstone Hassan Tower colonnade and Kasbah des Oudayas overlooking the Bou Regreg river in Rabat',
    riadImage: '/src/assets/images/city_rabat_tower_1796745631222.jpg',
    riadAlt: 'Rabat imperial stone colonnade and cedar gardens at Hassan Tower',
  },
  tangier: {
    id: 'tangier',
    cityName: 'Tangier',
    arabicTitle: 'طنجة',
    culturalSubtitle: 'Cap Spartel Lighthouse, Rif Indigo & Strait Teal',
    culturalStory:
      'Where the Atlantic meets the Mediterranean: the iconic Cap Spartel cliffside lighthouse, whitewashed Kasbah alleys, and deep Rif Mountain indigo.',
    architecturalMotif: 'strait',
    heroBgHex: '#0B1228',
    primaryHex: '#4338CA',
    secondaryHex: '#13949E',
    tertiaryHex: '#DE9A52',
    surfaceTintHex: '#F2F5FC',
    cardTintHex: '#DFE7F8',
    darkAccentHex: '#141E42',
    onPrimaryHex: '#FFFFFF',
    swatchNames: ['Rif Indigo', 'Strait Teal', 'Cap Spartel Sand'],
    landmarks: ['Cap Spartel Lighthouse', 'Petit Socco', 'Malabata Corniche'],
    heroHeadline: 'Made for the breeze of Tangier.',
    recommendedProductId: 'forum-tangier',
    towerName: 'Cap Spartel Lighthouse',
    towerImage: '/src/assets/images/city_tangier_tower_1796745630234.jpg',
    towerAlt:
      'Cap Spartel coastal lighthouse tower above turquoise Strait of Gibraltar cliffs and whitewashed Tangier kasbah rooftops',
    riadImage: '/src/assets/images/city_tangier_tower_1796745630234.jpg',
    riadAlt: 'Tangier Cap Spartel lighthouse and sunlit Rif indigo coastal terraces',
  },
};

export const PRODUCTS: Product[] = [
  {
    id: 'nmd-casablanca',
    name: 'NMD S1 Anfa Deco',
    priceMad: 2250,
    priceFormatted: '2,250 MAD',
    category: 'Running',
    cityId: 'casablanca',
    cityTag: 'Casablanca',
    citySpecialCraft: 'Hassan II Crystalline Midsole & Brass Deco Heel',
    isCityExclusive: true,
    categoryColorClass: 'text-majorelle',
    description:
      'Futuristic chalk knit runner with translucent Atlantic cobalt sole blocks and Art Deco brass heel.',
    details:
      'Sculpted for Boulevard d’Anfa and Corniche sunrise sprints, pairing a micro-engineered breathable knit sock upper with crystalline cobalt EVA midsole plugs.',
    materials: ['Anfa Engineered Knit', 'Crystalline Cobalt Boost', 'Art Deco Brushed Brass'],
    accentColors: ['#F4F7FB', '#1D5B9E', '#D4A843'],
    sizes: [39, 40, 41, 42, 43, 44, 45],
    image: '/src/assets/images/product_nmd_casablanca_1796747026344.jpg',
    alt: 'Futuristic white and Atlantic cobalt Adidas NMD S1 Anfa Deco sneaker with brass heel accent',
    badge: 'Casablanca City Special',
  },
  {
    id: 'ozweego-marrakech',
    name: 'Ozweego Koutoubia Ochre',
    priceMad: 1890,
    priceFormatted: '1,890 MAD',
    category: 'Originals',
    cityId: 'marrakech',
    cityTag: 'Marrakech',
    citySpecialCraft: 'Glowing Majorelle Piping & Koutoubia Ochre Suede',
    isCityExclusive: true,
    categoryColorClass: 'text-terracotta',
    description:
      'Neo-futuristic sculpted ochre suede upper charged with glowing Majorelle cobalt conduit piping.',
    details:
      'Channeling Marrakech dusk silhouettes, this AdiPRENE+ terrace sculpture blends sun-baked terracotta suede panels with electric cobalt piping lines.',
    materials: ['Koutoubia Ochre Suede', 'Luminous Cobalt Piping', 'Sculpted AdiPRENE+ Sole'],
    accentColors: ['#C44D28', '#3247C6', '#D4962A'],
    sizes: [38, 39, 40, 41, 42, 43, 44],
    image: '/src/assets/images/product_ozweego_marrakech_1796747028237.jpg',
    alt: 'Futuristic terracotta and glowing Majorelle blue Adidas Ozweego Koutoubia sneaker',
    badge: 'Marrakech City Special',
  },
  {
    id: '4dfwd-rabat',
    name: '4DFWD Kasbah Lattice',
    priceMad: 2690,
    priceFormatted: '2,690 MAD',
    category: 'Running',
    cityId: 'rabat',
    cityTag: 'Rabat',
    citySpecialCraft: '3D-Printed Zellige Lattice Midsole & Cedar Knit',
    isCityExclusive: true,
    categoryColorClass: 'text-olive',
    description:
      'Cutting-edge 3D-printed limestone lattice sole beneath an Imperial Cedar emerald knit upper.',
    details:
      'Crafted with forward-propulsion 3D-printed lattice cells echoing Rabat’s Almohad stonework, finished in Imperial Cedar Primegreen yarn.',
    materials: ['3D-Printed Zellige Lattice', 'Imperial Cedar Knit', 'Bou Regreg Limestone Grip'],
    accentColors: ['#226B4D', '#EDE9DF', '#C87A3E'],
    sizes: [39, 40, 41, 42, 43, 44, 45],
    image: '/src/assets/images/product_4dfwd_rabat_1796747027372.jpg',
    alt: 'Futuristic Adidas 4DFWD Kasbah Lattice running shoe with 3D-printed green and limestone sole',
    badge: 'Rabat City Special',
  },
  {
    id: 'forum-tangier',
    name: 'Forum Mod Tangier Horizon',
    priceMad: 1790,
    priceFormatted: '1,790 MAD',
    category: 'Terrazza',
    cityId: 'tangier',
    cityTag: 'Tangier',
    citySpecialCraft: 'Cap Spartel Bronze Clasp & Rif Ripstop Shell',
    isCityExclusive: true,
    categoryColorClass: 'text-majorelle',
    description:
      'Modular high-top in Rif indigo tumbled leather, Strait teal ripstop, and bronze buckle clasp.',
    details:
      'Engineered for Strait winds from Petit Socco to Cap Spartel with weather-sealed translucent teal ripstop quarters and an anodized magnetic collar buckle.',
    materials: ['Rif Indigo Leather', 'Strait Teal Ripstop', 'Bronze Magnetic Clasp'],
    accentColors: ['#1E2A5A', '#13949E', '#DE9A52'],
    sizes: [39, 40, 41, 42, 43, 44, 45],
    image: '/src/assets/images/product_forum_tangier_1796747027656.jpg',
    alt: 'Futuristic high-top Adidas Forum Mod Tangier Horizon in Rif indigo and teal ripstop',
    badge: 'Tangier City Special',
  },
  {
    id: 'campus-casablanca',
    name: 'Campus 00s Casablanca',
    priceMad: 1550,
    priceFormatted: '1,550 MAD',
    category: 'Originals',
    cityId: 'casablanca',
    cityTag: 'Casablanca',
    citySpecialCraft: 'Art Deco Brass Heel Stamp & White City Chalk Suede',
    categoryColorClass: 'text-majorelle',
    description: 'White City chalk suede with Atlantic cobalt stripes and Art Deco gold heel tab.',
    details:
      'Thick-tongued terrace icon reimagined in Casablanca chalk suede with deep ocean cobalt leather stripes and brushed brass heel embroidery.',
    materials: ['Chalk Nubuck Suede', 'Atlantic Cobalt Leather', 'Art Deco Foil Trim'],
    accentColors: ['#F4F7FB', '#1D5B9E', '#D4A843'],
    sizes: [39, 40, 41, 42, 43, 44, 45],
    image: '/src/assets/images/product_campus_casablanca_1796745093300.jpg',
    alt: 'Adidas Campus 00s Casablanca in chalk off-white suede with Atlantic blue stripes',
    badge: 'Anfa Flagship Drop',
  },
  {
    id: 'adizero-marrakech',
    name: 'Adizero Marrakech',
    priceMad: 2490,
    priceFormatted: '2,490 MAD',
    category: 'Running',
    cityId: 'marrakech',
    cityTag: 'Marrakech',
    citySpecialCraft: 'Marrakech Marathon EnergyRods & Desert Monomesh',
    categoryColorClass: 'text-majorelle',
    description: 'Featherweight desert ochre mesh racer with Majorelle blue EnergyRods midsole.',
    details:
      'Engineered for the Marrakech International Marathon: breathable sand monomesh upper over dual-layer Lightstrike Pro foam.',
    materials: ['Desert Sand Monomesh', 'Lightstrike Pro Foam', 'Majorelle Carbon Rods'],
    accentColors: ['#DFC59B', '#3247C6', '#C44D28'],
    sizes: [39, 40, 41, 42, 43, 44],
    image: '/src/assets/images/product_adizero_marrakech_1796745092536.jpg',
    alt: 'Adidas Adizero Marrakech marathon running shoe in sand mesh and Majorelle blue stripes',
    badge: 'Marathon Pro',
  },
  {
    id: 'predator-maghreb',
    name: 'Predator Maghreb',
    priceMad: 2350,
    priceFormatted: '2,350 MAD',
    category: 'Football',
    cityId: 'rabat',
    cityTag: 'Rabat',
    citySpecialCraft: 'Imperial Cedar Strikescale Knit & Gold Turf Outsole',
    categoryColorClass: 'text-terracotta',
    description: 'Terracotta crimson and Atlas cedar knit turf trainer with metallic gold stripes.',
    details:
      'Built for fast urban 5-a-side cages from Rabat Agdal to Hay Mohammadi, pairing grippy Strikescale knit ribs with an obsidian Lightstrike sole.',
    materials: ['Terracotta & Cedar Knit', 'Gold Foil Strikescale', 'Obsidian Turf Outsole'],
    accentColors: ['#C87A3E', '#226B4D', '#D4A843'],
    sizes: [40, 41, 42, 43, 44, 45],
    image: '/src/assets/images/product_predator_maghreb_1796745093708.jpg',
    alt: 'Adidas Predator Maghreb football trainer in terracotta and cedar green knit',
    badge: 'Pitch Edition',
  },
  {
    id: 'spezial-tangier',
    name: 'Handball Spezial Tangier',
    priceMad: 1400,
    priceFormatted: '1,400 MAD',
    category: 'Terrazza',
    cityId: 'tangier',
    cityTag: 'Tangier',
    citySpecialCraft: 'Rif Indigo Suede & Strait Coastal Gum Cup',
    categoryColorClass: 'text-olive',
    description: 'Rif mountain indigo and Strait teal suede finished with chalk cream stripes.',
    details:
      'Low-profile terrace heritage celebrating northern Moroccan coastal light, pairing washed indigo suede with Mediterranean teal overlays.',
    materials: ['Rif Indigo Suede', 'Strait Teal T-Toe', 'Natural Gum Rubber'],
    accentColors: ['#4338CA', '#13949E', '#E4D6BE'],
    sizes: [38, 39, 40, 41, 42, 43, 44],
    image: '/src/assets/images/product_spezial_tangier_1796745093276.jpg',
    alt: 'Adidas Handball Spezial Tangier in Rif indigo and teal suede on coastal stone',
    badge: 'Strait Coastal Capsule',
  },
  {
    id: 'samba-medina',
    name: 'Samba Medina',
    priceMad: 1450,
    priceFormatted: '1,450 MAD',
    category: 'Originals',
    cityId: 'marrakech',
    cityTag: 'Marrakech',
    citySpecialCraft: 'Hand-Dyed Terracotta Stripes & Foil Medina Stamp',
    categoryColorClass: 'text-olive',
    description: 'Sand suede upper with glazed terracotta three-stripes and natural gum sole.',
    details:
      'Finished in brushed Atlas sand nubuck with vegetable-tanned terracotta leather stripes and a gold foil Medina stamp on the lateral quarter.',
    materials: ['Atlas Sand Suede', 'Glazed Terracotta Leather', 'Natural Gum Outsole'],
    accentColors: ['#E4D6BE', '#C44D28', '#817662'],
    sizes: [39, 40, 41, 42, 43, 44, 45],
    image: '/src/assets/images/product_samba_medina_1796742499085.jpg',
    alt: 'Adidas Samba Medina in warm Moroccan sand suede with terracotta stripes',
    badge: 'Marrakech Capsule',
  },
  {
    id: 'gazelle-majorelle',
    name: 'Gazelle Majorelle',
    priceMad: 1350,
    priceFormatted: '1,350 MAD',
    category: 'Originals',
    cityId: 'marrakech',
    cityTag: 'Marrakech',
    citySpecialCraft: 'Jardin Majorelle Botanical Dye & Honey Gum Sole',
    categoryColorClass: 'text-majorelle',
    description: 'Cobalt Majorelle suede inspired by Jardin Majorelle with off-white leather lining.',
    details:
      'Rich pigment-dyed cobalt suede honoring Marrakech botanical courtyards, paired with full-grain off-white leather heel tabs and serrated stripes.',
    materials: ['Majorelle Cobalt Suede', 'Off-White Full-Grain Lining', 'Honey Gum Cup Sole'],
    accentColors: ['#3247C6', '#F5F1EA', '#8C6239'],
    sizes: [38, 39, 40, 41, 42, 43, 44],
    image: '/src/assets/images/product_gazelle_majorelle_1796742499561.jpg',
    alt: 'Adidas Gazelle Majorelle in deep Majorelle blue suede with off-white stripes',
    badge: 'Flagship Exclusive',
  },
  {
    id: 'ultraboost-atlas',
    name: 'Ultraboost Atlas',
    priceMad: 2100,
    priceFormatted: '2,100 MAD',
    category: 'Running',
    cityId: 'casablanca',
    cityTag: 'Casablanca',
    citySpecialCraft: 'Corniche Ocean Humidity Knit & Carbon Torsion',
    categoryColorClass: 'text-olive',
    description: 'Engineered Primeknit in obsidian and Atlas olive built for Corniche endurance runs.',
    details:
      'Breathable multi-zone Primeknit calibrated for Atlantic coastal humidity, resting on high-return Linear Energy Push Boost cushioning.',
    materials: ['Obsidian Primeknit+', 'Atlas Olive Weave', 'Continental Rubber Tread'],
    accentColors: ['#161616', '#1D5B9E', '#D4A843'],
    sizes: [40, 41, 42, 43, 44, 45],
    image: '/src/assets/images/product_ultraboost_atlas_1796742500388.jpg',
    alt: 'Adidas Ultraboost Atlas in matte obsidian and Atlas olive knit',
    badge: 'Run Lab Tuned',
  },
  {
    id: 'terrazza-mule',
    name: 'Terrazza Mule',
    priceMad: 950,
    priceFormatted: '950 MAD',
    category: 'Terrazza',
    cityId: 'rabat',
    cityTag: 'Rabat',
    citySpecialCraft: 'Bou Regreg Stone Bio-EVA & Brushed Courtyard Clasp',
    categoryColorClass: 'text-olive',
    description: 'Sculpted sand foam recovery slide finished with a brushed metal courtyard clasp.',
    details:
      'One-piece bio-EVA recovery silhouette modeled after sunlit riad stone steps, complete with an adjustable brushed bronze buckle strap.',
    materials: ['Dual-Density Sand Bio-EVA', 'Brushed Bronze Clasp', 'Contoured Footbed'],
    accentColors: ['#E4D6BE', '#226B4D', '#C87A3E'],
    sizes: [39, 40, 41, 42, 43, 44],
    image: '/src/assets/images/product_terrazza_slide_1796742500443.jpg',
    alt: 'Adidas Terrazza Mule in sculpted sand foam on zellige tile',
    badge: 'Courtyard Recovery',
  },
];

export const STORES: Record<CityId, StoreLocation> = {
  casablanca: {
    id: 'casablanca',
    cityLabel: 'Casablanca',
    badge: 'Flagship · Originals & Run Lab',
    name: 'Casablanca Flagship',
    address: "142 Boulevard d'Anfa, Racine, Casablanca 20050",
    hours: 'Mon – Sun · 10:00 – 22:00',
    coordinates: '33.5914° N, 7.6352° W',
    latLng: { lat: 33.5914, lng: -7.6352 },
    zoomLevel: 14,
    services: ['Originals Gallery', 'Adizero Run Lab', 'Same-Day Pickup'],
  },
  marrakech: {
    id: 'marrakech',
    cityLabel: 'Marrakech',
    badge: 'Riad Flagship · Customization Bar & Zellige Wall',
    name: 'Marrakech Riad',
    address: '88 Avenue Mohammed V, Gueliz, Marrakech 40000',
    hours: 'Mon – Sun · 10:00 – 22:30',
    coordinates: '31.6346° N, 8.0104° W',
    latLng: { lat: 31.6346, lng: -8.0104 },
    zoomLevel: 14,
    services: ['Fez Zellige Installation', 'Customization Bar', 'Courtyard Lounge'],
  },
  rabat: {
    id: 'rabat',
    cityLabel: 'Rabat',
    badge: 'Concept Store · Heritage Wall',
    name: 'Rabat Agdal',
    address: '24 Avenue Fal Ould Oumeir, Agdal, Rabat 10090',
    hours: 'Mon – Sun · 10:00 – 21:30',
    coordinates: '33.9985° N, 6.8492° W',
    latLng: { lat: 33.9985, lng: -6.8492 },
    zoomLevel: 14,
    services: ['Terrace Archive', 'Football Kits', 'Click & Collect'],
  },
  tangier: {
    id: 'tangier',
    cityLabel: 'Tangier',
    badge: 'Coastal Hub · Football & Terrazza',
    name: 'Tangier Corniche',
    address: '10 Boulevard Mohammed VI, Malabata, Tangier 90000',
    hours: 'Mon – Sun · 10:30 – 22:00',
    coordinates: '35.7745° N, 5.7848° W',
    latLng: { lat: 35.7745, lng: -5.7848 },
    zoomLevel: 14,
    services: ['Corniche Run Club', 'Terrazza Editions', 'Custom Lace Bar'],
  },
};

export const STORE_CITY_ORDER: CityId[] = ['casablanca', 'marrakech', 'rabat', 'tangier'];

export const EXPERIENCE_ZONES: ExperienceZone[] = [
  {
    id: 'customization',
    title: 'Customization Bar',
    icon: 'customization',
    description:
      'Personalize any pair with laser-engraved Moroccan geometric dubraes, hand-dyed terracotta laces, and bespoke Arabic or Latin monogramming while you wait.',
    schedule: 'Daily · 11:00 – 21:00 · Gueliz & Anfa',
    highlight: 'Complimentary laser dubrae engraving with every Medina Gallery edition.',
  },
  {
    id: 'run-lab',
    title: 'Run Lab',
    icon: 'run-lab',
    description:
      'High-speed gait analysis and Adizero fitting sessions led by Casablanca marathon pacers, paired with weekly sunrise courtyard run clubs.',
    schedule: 'Thu & Sun · 07:00 Sunrise Pace Group',
    highlight: '15-minute 3D pressure-plate stride diagnostic available walk-in or by booking.',
  },
  {
    id: 'heritage',
    title: 'Heritage Wall',
    icon: 'heritage',
    description:
      'A rotating archive of classic Adidas terrace silhouettes alongside Moroccan football kits, vintage match posters, and local photographer commissions.',
    schedule: 'Season 04 Exhibition · Free Gallery Entry',
    highlight: 'Featuring 1986–2026 Moroccan pitch archives and Fez artisan material studies.',
  },
];

export function createInitialStockMatrix(): StockMatrix {
  const matrix: StockMatrix = {};
  PRODUCTS.forEach((product, pIdx) => {
    matrix[product.id] = {
      casablanca: {},
      marrakech: {},
      rabat: {},
      tangier: {},
    };
    STORE_CITY_ORDER.forEach((cityId, cIdx) => {
      const isHomeCity = product.cityId === cityId;
      product.sizes.forEach((size, sIdx) => {
        // Home flagship holds deeper size run; other cities carry limited/scarce drops
        const seed = (pIdx * 7 + cIdx * 3 + sIdx * 5) % 6;
        matrix[product.id][cityId][size] = isHomeCity ? 4 + seed : seed === 0 ? 0 : 1 + (seed % 3);
      });
    });
  });
  return matrix;
}

export function getCityProductStock(
  matrix: StockMatrix,
  productId: string,
  cityId: CityId
): number {
  const sizesMap = matrix[productId]?.[cityId];
  if (!sizesMap) return 0;
  return Object.values(sizesMap).reduce((sum, qty) => sum + qty, 0);
}

export function getProductTotalStock(matrix: StockMatrix, productId: string): number {
  return STORE_CITY_ORDER.reduce(
    (sum, cityId) => sum + getCityProductStock(matrix, productId, cityId),
    0
  );
}
