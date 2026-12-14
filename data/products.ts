export interface Product {
  id: string;
  name: {
    en: string;
    ml: string;
  };
  slug: string;
  description: {
    en: string;
    ml: string;
  };
  price: number | null; // null indicates price on WhatsApp request
  unit: 'pair' | 'trio' | 'piece' | 'pack of 5';
  categoryId: string;
  images: string[];
  quantity?: number|null;
  listed?: boolean;
  inStock: boolean;
  featured: boolean;
  badge?: 'bestseller' | 'showGrade' | 'rare' | 'new';
  tags: ('beginner' | 'colourful' | 'pair' | 'shrimp')[];
  careLevel: 'Easy' | 'Intermediate' | 'Hardy';
  size?: string;
  temperature?: string;
  phRange?: string;
  tankSize?: string;
  diet?: {
    en: string;
    ml: string;
  };
  breederNotes?: {
    en: string;
    ml: string;
  };
}

export const PRODUCTS: Product[] = [
  {
    id: 'dumbo-ear-red-tail-guppy',
    slug: 'dumbo-ear-red-tail-guppy',
    name: {
      en: 'Dumbo Ear Red Tail Guppy (Pair)',
      ml: 'ഡംബോ ഇയർ റെഡ് ടെയിൽ ഗപ്പി (ജോഡി)', // ML: needs native review
    },
    description: {
      en: 'Oversized fluttering pectoral fins resembling elephant ears with deep crimson tails. Active breeders with proven stable genetics.',
      ml: 'വലിയ ചിറകുകളും കടും ചുവപ്പ് വാലുമുള്ള മനോഹരമായ ഡംബോ ഇയർ ഗപ്പി ജോഡി. മികച്ച ബ്രീഡിംഗ് ക്വാളിറ്റി.', // ML: needs native review
    },
    price: null,
    unit: 'pair',
    categoryId: 'guppies',
    images: ['/assets/products/guppy-dumbo-mosaic.png', '/assets/gallery/gallery-2.png'],
    inStock: true,
    featured: true,
    badge: 'showGrade',
    tags: ['colourful', 'pair'],
    careLevel: 'Easy',
    size: '3.5 - 4.5 cm',
    temperature: '23°C - 28°C',
    phRange: '7.0 - 7.8',
    tankSize: '15+ Litres',
    diet: {
      en: 'Live Moina, Artemia nauplii, and high-protein micro pellets.',
      ml: 'ലൈവ് മോയിന, ആർട്ടീമിയ, മൈക്രോ പെല്ലറ്റുകൾ.', // ML: needs native review
    },
    breederNotes: {
      en: 'Conditioned in outdoor sunlight tubs in Nooluvally. Males show intense pectoral ear expansion by 2.5 months.',
      ml: 'നൂലുവള്ളിയിലെ പ്രകൃതിദത്ത ടബ്ബുകളിൽ വളർത്തിയത്. 2.5 മാസം പ്രായമാകുമ്പോൾ തന്നെ വലിയ ചിറകുകൾ കാണാൻ സാധിക്കും.', // ML: needs native review
    },
  },
  {
    id: 'albino-full-red-guppy',
    slug: 'albino-full-red-guppy',
    name: {
      en: 'Albino Full Red Guppy (Trio)',
      ml: 'ആൽബിനോ ഫുൾ റെഡ് ഗപ്പി (ട്രിയോ)', // ML: needs native review
    },
    description: {
      en: 'Stunning saturated ruby red body and fins with ruby eyes. Pure line strain bred in shaded outdoor ponds.',
      ml: 'ചുവന്ന കണ്ണുകളും മുഴുവൻ കടും ചുവപ്പ് നിറവുമുള്ള ആൽബിനോ ഫുൾ റെഡ് ഗപ്പി. 1 മെയിൽ + 2 ഫീമെയിൽ ട്രിയോ.', // ML: needs native review
    },
    price: null,
    unit: 'trio',
    categoryId: 'guppies',
    images: ['/assets/products/guppy-full-red.png', '/assets/gallery/gallery-2.png'],
    inStock: true,
    featured: true,
    badge: 'bestseller',
    tags: ['colourful', 'pair'],
    careLevel: 'Intermediate',
    size: '3.5 - 4 cm',
    temperature: '24°C - 27°C',
    phRange: '7.0 - 7.5',
    tankSize: '20+ Litres',
    diet: {
      en: 'Decapsulated artemia, live daphnia, and spirulina flakes.',
      ml: 'ഡികാപ്സിലേറ്റഡ് ആർട്ടീമിയ, ലൈവ് ഡാഫ്നിയ, സ്പിറുലിന ഫ്ലേക്സ്.', // ML: needs native review
    },
    breederNotes: {
      en: 'Requires clean, mature water parameters. One male paired with two virgin females for high fry yield.',
      ml: 'നല്ല തെളിഞ്ഞ വെള്ളത്തിൽ വളർത്തുക. കൂടുതൽ കുഞ്ഞുങ്ങളെ ലഭിക്കാൻ 1 ആൺ + 2 പെൺ അനുപാതം മികച്ചതാണ്.', // ML: needs native review
    },
  },
  {
    id: 'blue-dragon-guppy',
    slug: 'blue-dragon-guppy',
    name: {
      en: 'Blue Dragon Guppy (Pair)',
      ml: 'ബ്ലൂ ഡ്രാഗൺ ഗപ്പി (ജോഡി)', // ML: needs native review
    },
    description: {
      en: 'Iridescent metallic blue scales over dark body contrast with broad caudal fin spread.',
      ml: 'തിളങ്ങുന്ന മെറ്റാലിക് നീല നിറത്തോടു കൂടിയ അപൂർവ്വയിനം ബ്ലൂ ഡ്രാഗൺ ഗപ്പി ജോഡി.', // ML: needs native review
    },
    price: null,
    unit: 'pair',
    categoryId: 'guppies',
    images: ['/assets/products/guppy-blue-dragon.png', '/assets/gallery/gallery-2.png'],
    inStock: true,
    featured: false,
    badge: 'rare',
    tags: ['colourful', 'pair'],
    careLevel: 'Easy',
    size: '3.5 - 4.5 cm',
    temperature: '23°C - 28°C',
    phRange: '7.0 - 7.6',
    tankSize: '15+ Litres',
    diet: {
      en: 'Micro worms, bloodworms, and balanced color flakes.',
      ml: 'മൈക്രോ വേംസ്, ബ്ലഡ് വേംസ്, കളർ പെല്ലറ്റുകൾ.', // ML: needs native review
    },
    breederNotes: {
      en: 'Exceptional metallic sheen under full spectrum planted aquarium LED lights.',
      ml: 'അക്വേറിയം എൽഇഡി ലൈറ്റുകളിൽ തിളങ്ങുന്ന ഭംഗിയുള്ള അപൂർവ്വയിനം.', // ML: needs native review
    },
  },
  {
    id: 'fire-red-cherry-shrimp',
    slug: 'fire-red-cherry-shrimp',
    name: {
      en: 'Fire Red Cherry Shrimp (Pack of 5)',
      ml: 'ഫയർ റെഡ് ചെറി ഷ്രിമ്പ് (5 എണ്ണം)', // ML: needs native review
    },
    description: {
      en: 'High-grade opaque red Neocaridina shrimp. Excellent tank janitors that keep plants free of biofilm and soft algae.',
      ml: 'കടും ചുവപ്പ് നിറമുള്ള പ്ലാന്റഡ് ടാങ്ക് ചെമ്മീനുകൾ. ടാങ്കിലെ ആൽഗകൾ വൃത്തിയാക്കാൻ ഏറെ ഉത്തമം.', // ML: needs native review
    },
    price: null,
    unit: 'pack of 5',
    categoryId: 'shrimps',
    images: ['/assets/products/shrimp-red-cherry.png', '/assets/gallery/gallery-3.png'],
    inStock: true,
    featured: true,
    badge: 'bestseller',
    tags: ['shrimp', 'beginner'],
    careLevel: 'Hardy',
    size: '1.5 - 2 cm',
    temperature: '20°C - 27°C',
    phRange: '6.5 - 7.5',
    tankSize: '10+ Litres',
    diet: {
      en: 'Biofilm, mulberry leaves, spirulina wafers, and shrimp pellets.',
      ml: 'ബയോഫിലിം, മൾബറി ഇലകൾ, സ്പിറുലിന ഗുളികകൾ.', // ML: needs native review
    },
    breederNotes: {
      en: 'Highly prolific breeders in planted setups with Indian almond leaves (badam leaves).',
      ml: 'ബാദാം ഇലകൾ ഇട്ട പ്ലാന്റഡ് ടാങ്കുകളിൽ വേഗത്തിൽ പെറ്റുപെരുകും.', // ML: needs native review
    },
  },
  {
    id: 'blue-dream-velvet-shrimp',
    slug: 'blue-dream-velvet-shrimp',
    name: {
      en: 'Blue Dream Velvet Shrimp (Pack of 5)',
      ml: 'ബ്ലൂ ഡ്രീം വെൽവെറ്റ് ഷ്രിമ്പ് (5 എണ്ണം)', // ML: needs native review
    },
    description: {
      en: 'Deep sapphire blue coloration throughout shell and legs. Stable strain that breeds true in balanced freshwater setups.',
      ml: 'നീലക്കല്ലിന്റെ നിറമുള്ള മനോഹരമായ ബ്ലൂ ഡ്രീം ഷ്രിമ്പുകൾ. ശുദ്ധജല പ്ലാന്റഡ് ടാങ്കുകളിൽ വേഗത്തിൽ ഇണങ്ങും.', // ML: needs native review
    },
    price: null,
    unit: 'pack of 5',
    categoryId: 'shrimps',
    images: ['/assets/products/shrimp-blue-dream.png', '/assets/gallery/gallery-3.png'],
    inStock: true,
    featured: true,
    badge: 'showGrade',
    tags: ['shrimp', 'colourful'],
    careLevel: 'Easy',
    size: '1.5 - 2 cm',
    temperature: '21°C - 26°C',
    phRange: '6.8 - 7.6',
    tankSize: '10+ Litres',
    diet: {
      en: 'Algae wafers, boiled spinach, and mineral shrimp sticks.',
      ml: 'ആൽഗ വേഫറുകൾ, വേവിച്ച ചീര, മിനറൽ സ്റ്റിക്സ്.', // ML: needs native review
    },
    breederNotes: {
      en: 'Kept on dark basalt substrate to intensify deep sapphire carapace coloration.',
      ml: 'കറുത്ത സബ്‌സ്‌ട്രേറ്റിൽ വളർത്തിയാൽ നീല നിറത്തിന് കൂടുതൽ തെളിച്ചം കിട്ടും.', // ML: needs native review
    },
  },
  {
    id: 'sunset-mickey-mouse-platy',
    slug: 'sunset-mickey-mouse-platy',
    name: {
      en: 'Sunset Mickey Mouse Platy (Pair)',
      ml: 'സൺസെറ്റ് മിക്കി മൗസ് പ്ലാറ്റി (ജോഡി)', // ML: needs native review
    },
    description: {
      en: 'Glowing gradient from yellow dorsal to deep orange caudal with iconic black tail pattern. Ultra-hardy beginner livebearer.',
      ml: 'മഞ്ഞയും ഓറഞ്ചും കലർന്ന ശരീരവും വാലിൽ പ്രത്യേക അടയാളവുമുള്ള പ്ലാറ്റി. തുടക്കക്കാർക്ക് വളരെ എളുപ്പം വളർത്താം.', // ML: needs native review
    },
    price: null,
    unit: 'pair',
    categoryId: 'platies',
    images: ['/assets/products/platy-mickey-mouse.png', '/assets/gallery/gallery-1.png'],
    inStock: true,
    featured: true,
    tags: ['beginner', 'colourful', 'pair'],
    careLevel: 'Hardy',
    size: '4 - 5 cm',
    temperature: '22°C - 28°C',
    phRange: '7.0 - 8.0',
    tankSize: '25+ Litres',
    diet: {
      en: 'Vegetable flakes, brine shrimp, and micro granules.',
      ml: 'വെജിറ്റബിൾ ഫ്ലേക്സ്, ബ്രൈൻ ഷ്രിമ്പ്, മൈക്രോ ഗ്രാനുൾസ്.', // ML: needs native review
    },
    breederNotes: {
      en: 'Bred in natural outdoor algae tubs for natural immunity and vibrant color development.',
      ml: 'സ്വാഭാവിക ആൽഗ ടബ്ബുകളിൽ വളർത്തിയതിനാൽ ഉയർന്ന രോഗപ്രതിരോധ ശേഷിയുണ്ട്.', // ML: needs native review
    },
  },
  {
    id: 'electric-yellow-lab-cichlid',
    slug: 'electric-yellow-lab-cichlid',
    name: {
      en: 'Electric Yellow Lab Cichlid (Piece)',
      ml: 'ഇലക്ട്രിക് യെല്ലോ ലാബ് സിക്ലിഡ് (ഒരെണ്ണം)', // ML: needs native review
    },
    description: {
      en: 'Vibrant canary yellow body with jet-black fin highlights. Peaceful Mbuna cichlid, ideal for rocky aquarium displays.',
      ml: 'കറുത്ത വരകളോടു കൂടിയ തിളങ്ങുന്ന മഞ്ഞ നിറമുള്ള സിക്ലിഡ്. റോക്കി അക്വേറിയങ്ങൾക്ക് ഏറ്റവും മികച്ച ഭംഗി നൽകുന്നു.', // ML: needs native review
    },
    price: null,
    unit: 'piece',
    categoryId: 'cichlids',
    images: ['/assets/products/cichlid-electric-yellow.png', '/assets/gallery/gallery-6.png'],
    inStock: true,
    featured: true,
    badge: 'bestseller',
    tags: ['colourful'],
    careLevel: 'Hardy',
    size: '5 - 6 cm',
    temperature: '24°C - 28°C',
    phRange: '7.8 - 8.6',
    tankSize: '75+ Litres',
    diet: {
      en: 'Spirulina cichlid pellets, blanched peas, and krill.',
      ml: 'സിക്ലിഡ് പെല്ലറ്റുകൾ, സ്പിറുലിന, ഗ്രീൻ പീസ്.', // ML: needs native review
    },
    breederNotes: {
      en: 'Provides stunning contrast in tanks with Texas holy rock or dark slate rockwork.',
      ml: 'കല്ലുകൾ വെച്ച റോക്കി ടാങ്കുകളിൽ വളർത്താൻ ഏറ്റവും അനുയോജ്യമായ സമാധാനപരമായ സിക്ലിഡ്.', // ML: needs native review
    },
  },
  {
    id: 'blue-ram-cichlid',
    slug: 'blue-ram-cichlid',
    name: {
      en: 'Electric Blue Ram Cichlid (Pair)',
      ml: 'ഇലക്ട്രിക് ബ്ലൂ റാം സിക്ലിഡ് (ജോഡി)', // ML: needs native review
    },
    description: {
      en: 'Spectacular dwarf cichlid exhibiting intense shimmering cyan luminescence. Peaceful temperament for planted community tanks.',
      ml: 'നീല വെളിച്ചം പോലെ തിളങ്ങുന്ന ഡ്വാർഫ് സിക്ലിഡ് ജോഡി. പ്ലാന്റഡ് കമ്മ്യൂണിറ്റി ടാങ്കുകൾക്ക് അനുയോജ്യം.', // ML: needs native review
    },
    price: null,
    unit: 'pair',
    categoryId: 'cichlids',
    images: ['/assets/products/cichlid-blue-ram.png', '/assets/gallery/gallery-6.png'],
    inStock: true,
    featured: false,
    badge: 'showGrade',
    tags: ['colourful', 'pair'],
    careLevel: 'Intermediate',
    size: '4 - 5 cm',
    temperature: '26°C - 30°C',
    phRange: '6.0 - 7.0',
    tankSize: '40+ Litres',
    diet: {
      en: 'Frozen bloodworms, baby brine shrimp, and sinking pellets.',
      ml: 'ബ്ലഡ് വേംസ്, ബേബി ബ്രൈൻ ഷ്രിമ്പ്, സ്പെഷ്യൽ പെല്ലറ്റുകൾ.', // ML: needs native review
    },
    breederNotes: {
      en: 'Prefers warm, soft water with dense live plants and driftwood shelter.',
      ml: 'ചെടികളും തടിക്കഷണങ്ങളും വെച്ച അല്പം ചൂടുള്ള വെള്ളത്തിൽ മികച്ച നിറം പ്രദർശിപ്പിക്കും.', // ML: needs native review
    },
  },
  {
    id: 'electric-blue-crayfish',
    slug: 'electric-blue-crayfish',
    name: {
      en: 'Electric Blue Crayfish (Piece)',
      ml: 'ഇലക്ട്രിക് ബ്ലൂ ക്രേഫിഷ് (ഒരെണ്ണം)', // ML: needs native review
    },
    description: {
      en: 'Showstopper freshwater crustacean with piercing cobalt claws and shell. Vigorous scavenger that commands attention.',
      ml: 'കടും നീല നിറമുള്ള ശുദ്ധജല അലങ്കാര കൊഞ്ച്. ടാങ്കിന്റെ അടിത്തട്ടിൽ സജീവമായി വിഹരിക്കുന്ന ആകർഷകമായ ജീവി.', // ML: needs native review
    },
    price: null,
    unit: 'piece',
    categoryId: 'crayfish',
    images: ['/assets/products/crayfish-electric-blue.png', '/assets/gallery/gallery-8.png'],
    inStock: true,
    featured: true,
    badge: 'rare',
    tags: ['colourful', 'shrimp'],
    careLevel: 'Hardy',
    size: '6 - 8 cm',
    temperature: '20°C - 26°C',
    phRange: '7.0 - 8.0',
    tankSize: '30+ Litres',
    diet: {
      en: 'Sinking invertebrate pellets, chopped fish meat, and boiled zucchini.',
      ml: 'ഇൻവെർട്ടിബ്രേറ്റ് പെല്ലറ്റുകൾ, മീൻ കഷണങ്ങൾ, വേവിച്ച പച്ചക്കറികൾ.', // ML: needs native review
    },
    breederNotes: {
      en: 'Provide ceramic tubes or caves. Water requires adequate calcium for thick, healthy shell molting.',
      ml: 'ഒളിച്ചിരിക്കാൻ കട്ടകളോ പൈപ്പുകളോ നൽകുക. തോട് പൊഴിക്കാൻ കാൽസ്യത്തിന്റെ സാന്നിധ്യം ആവശ്യമാണ്.', // ML: needs native review
    },
  },
  {
    id: 'white-ghost-crayfish',
    slug: 'white-ghost-crayfish',
    name: {
      en: 'White Ghost Crayfish (Piece)',
      ml: 'വൈറ്റ് ഗോസ്റ്റ് ക്രേഫിഷ് (ഒരെണ്ണം)', // ML: needs native review
    },
    description: {
      en: 'Porcelain white carapace with delicate blush markings on chelae. Fascinating molting and foraging behavior.',
      ml: 'വെണ്ണക്കല്ല് പോലെയുള്ള വെളുത്ത നിറമുള്ള അപൂർവ്വയിനം വൈറ്റ് ഗോസ്റ്റ് ക്രേഫിഷ്.', // ML: needs native review
    },
    price: null,
    unit: 'piece',
    categoryId: 'crayfish',
    images: ['/assets/products/crayfish-white-ghost.png', '/assets/gallery/gallery-8.png'],
    inStock: false,
    featured: false,
    badge: 'rare',
    tags: ['shrimp'],
    careLevel: 'Hardy',
    size: '5 - 7 cm',
    temperature: '20°C - 26°C',
    phRange: '7.0 - 7.8',
    tankSize: '30+ Litres',
    diet: {
      en: 'Algae wafers, sinking pellets, and leaf litter.',
      ml: 'ആൽഗ വേഫറുകൾ, സിങ്കിംഗ് പെല്ലറ്റുകൾ.', // ML: needs native review
    },
    breederNotes: {
      en: 'Stunning centerpiece crustacean. Keep tight-fitting aquarium lid as crayfish are known climbers.',
      ml: 'മുകളിൽ നല്ല അടപ്പുള്ള അക്വേറിയങ്ങളിൽ സൂക്ഷിക്കുക.', // ML: needs native review
    },
  },
];
