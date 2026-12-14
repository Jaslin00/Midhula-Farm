/**
 * BRAND CONFIGURATION FOR MIDHULA FARM HUT
 * Single source of truth for brand facts, contact info, and placeholders.
 * All unconfirmed items are explicitly marked with `isPlaceholder: true` and comments.
 */

export const BRAND_CONFIG = {
  name: {
    en: "Midhula Farm Hut",
    ml: "മിഥുല ഫാം ഹട്ട്",
  },
  tagline: {
    en: "Ornamental Fish Farm & Live-Fish Breeder",
    ml: "അലങ്കാര മത്സ്യ ഫാം & ലൈവ് ബ്രീഡർ",
  },
  taglineSecondary: {
    en: "Pure Strain Fish & Invertebrates Bred with Care in Kerala",
    ml: "കേരളത്തിൽ ശ്രദ്ധയോടെ വളർത്തുന്ന ശുദ്ധ ഇനം മത്സ്യങ്ങൾ",
  },
  location: {
    village: "Nooluvally",
    district: "Thrissur",
    state: "Kerala",
    country: "India",
    pincode: "680519", // PLACEHOLDER: Confirm exact postal code for Nooluvally, Thrissur
    fullAddress: "Nooluvally, Thrissur, Kerala, India - 680519", // PLACEHOLDER: Detailed door/landmark number
    googleMapsUrl: "https://maps.google.com/?q=Nooluvally+Thrissur+Kerala", // PLACEHOLDER: Pin exact farm location link
  },
  contact: {
    whatsappRaw: "918129120437",
    whatsappFormatted: "+91 81291 20437",
    email: "midhulafarmhut@example.com", // PLACEHOLDER: Confirm official email address
  },
  socials: {
    instagram: {
      url: "https://www.instagram.com/midhula_farm_hut/",
      handle: "@midhula_farm_hut",
      followerCount: "28.7K",
      followerCountRaw: 28700,
    },
    youtube: {
      url: "https://youtube.com/@midhulafarmhut_placeholder", // PLACEHOLDER: Confirm exact YouTube channel URL
      handle: "@MidhulaFarmHut",
      subscriberCount: "~75K", // PLACEHOLDER: Confirm actual subscriber count with owner
      subscriberCountRaw: 75000,
    },
  },
  shipping: {
    method: "Oxygen-packed courier delivery",
    areas: "Kerala & Select Outstation Hubs", // PLACEHOLDER: Confirm pan-India or specific courier pin codes
    liveArrivalGuarantee: "Subject to terms & transit conditions", // PLACEHOLDER: Confirm exact live arrival policy
    dispatchDays: "Mondays & Tuesdays (to avoid weekend courier delays)", // PLACEHOLDER: Confirm dispatch routine
    packingDetails:
      "Medical grade oxygen bags + insulated thermocol box + double sealed casing",
  },
  palette: {
    // ESTIMATED FROM SCREENSHOTS; confirm with color picker on original logo vector/photos
    ink: "#101214",
    surface: "#19212A",
    paper: "#F3F8F8",
    cardLight: "#FFFFFF",
    crimson: "#B0242F",
    leaf: "#3FAE55",
    amber: "#FFA726",
    aqua: "#29A3DC",
    textDark: "#101214",
    textLight: "#F4F1EA",
  },
  metrics: [
    {
      value: "28.7K+",
      label: { en: "Instagram Community", ml: "ഇൻസ്റ്റാഗ്രാം ഫോളോവേഴ്സ്" },
      isPlaceholder: false,
    },
    {
      value: "~75K",
      label: { en: "YouTube Subscribers", ml: "യൂട്യൂബ് സബ്‌സ്ക്രൈബർമാർ" },
      isPlaceholder: true, // confirm with owner
    },
    {
      value: "100%",
      label: { en: "Farm-Bred Strains", ml: "ഫാമിൽ തന്നെ ബ്രീഡ് ചെയ്തത്" },
      isPlaceholder: false,
    },
    {
      value: "Oxygen-Packed",
      label: { en: "Courier Transit Care", ml: "ഓക്സിജൻ പായ്ക്കിംഗ് കൊറിയർ" },
      isPlaceholder: false,
    },
  ],
};
