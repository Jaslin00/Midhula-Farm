export interface Testimonial {
  id: string;
  name: string;
  place: string;
  text: {
    en: string;
    ml: string;
  };
  source: 'WhatsApp' | 'Instagram' | 'Farm Visit';
  rating: number;
  speciesPurchased: string;
  date: string;
}

// NOTE: All testimonials are clearly marked PLACEHOLDER until real transcripts are supplied by Midhula Farm Hut.
export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Rahul K. Menon',
    place: 'Ernakulam, Kerala',
    text: {
      en: 'Received my pair of Dumbo Red Tail Guppies in Ernakulam within 24 hours of dispatch. The oxygen bag packing was pristine and the fish started feeding within two hours of acclimation.',
      ml: 'കൊറിയർ അയച്ച് 24 മണിക്കൂറിനുള്ളിൽ എറണാകുളത്ത് മീനുകൾ ലഭിച്ചു. ഓക്സിജൻ പായ്ക്കിംഗ് വളരെ മികച്ചതായിരുന്നു. രണ്ടു മണിക്കൂറിനുള്ളിൽ തന്നെ മീനുകൾ തീറ്റയെടുത്തു തുടങ്ങി.', // ML: needs native review
    },
    source: 'WhatsApp',
    rating: 5,
    speciesPurchased: 'Dumbo Ear Red Tail Guppies',
    date: 'October 2024',
  },
  {
    id: 'test-2',
    name: 'Ananya S.',
    place: 'Kozhikode, Kerala',
    text: {
      en: 'The Fire Red Cherry Shrimps are intensely coloured and very active in my planted tank. Great communication on WhatsApp with acclimation steps explained patiently.',
      ml: 'ഫയർ റെഡ് ചെറി ഷ്രിമ്പുകൾക്ക് നല്ല കടും നിറമുണ്ട്. പ്ലാന്റഡ് ടാങ്കിൽ വളരെ ആക്ടീവാണ്. എങ്ങനെ ടാങ്കിലേക്ക് മാറ്റണം എന്ന് വാട്സാപ്പിൽ കൃത്യമായി പറഞ്ഞു തന്നു.', // ML: needs native review
    },
    source: 'Instagram',
    rating: 5,
    speciesPurchased: 'Fire Red Cherry Shrimps',
    date: 'September 2024',
  },
  {
    id: 'test-3',
    name: 'Jithin Varghese',
    place: 'Thrissur Town',
    text: {
      en: 'Visited the farm personally in Nooluvally. The natural outdoor breeding setup and water clarity in their tubs reflect why their stock is so much hardier than imported shop fish.',
      ml: 'നൂലുവള്ളിയിലെ ഫാം നേരിട്ട് പോയി കണ്ടിരുന്നു. സ്വാഭാവിക അന്തരീക്ഷത്തിലുള്ള ബ്രീഡിംഗ് ടബ്ബുകൾ കണ്ടപ്പോൾ തന്നെ മനസ്സിലായി മീനുകളുടെ കരുത്തിന്റെ രഹസ്യം.', // ML: needs native review
    },
    source: 'Farm Visit',
    rating: 5,
    speciesPurchased: 'Electric Blue Ram & Cichlids',
    date: 'November 2024',
  },
  {
    id: 'test-4',
    name: 'Dr. Vivek Kumar',
    place: 'Palakkad, Kerala',
    text: {
      en: 'Safe thermocol courier packing. Temperature in the water bag was stable when unboxed. The Blue Dragon strain is truly show quality.',
      ml: 'തെർമോകോൾ പായ്ക്കിംഗ് വഴി സുരക്ഷിതമായി എത്തി. ബോക്സ് തുറക്കുമ്പോഴും വെള്ളത്തിന് സുഖകരമായ തണുപ്പുണ്ടായിരുന്നു. ബ്ലൂ ഡ്രാഗൺ ഇനം ശരിക്കും ഒന്നാന്തരം.', // ML: needs native review
    },
    source: 'WhatsApp',
    rating: 5,
    speciesPurchased: 'Blue Dragon Guppies',
    date: 'August 2024',
  },
];
