export interface SamplePreset {
  id: string;
  country?: string;
  countryFlag?: string;
  titleMy: string;
  titleEn: string;
  descriptionMy: string;
  ingredients: string[];
  ingredientsEn?: string[];
  cuisine: string;
  imageEmoji: string;
  sampleImageUrl?: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'egg-tomato',
    country: 'my',
    countryFlag: '🇲🇲',
    titleMy: 'ကြက်ဥ + ခရမ်းချဉ်သီး + ကြက်သွန်',
    titleEn: 'Eggs & Tomato Home Style',
    descriptionMy: 'မြန်မာအိမ်တိုင်း အလွယ်တကူချက်စားလေ့ရှိသော ကြက်ဥခရမ်းချဉ်သီး မွှေကြော် သို့မဟုတ် ဆီပြန်ဟင်း',
    ingredients: ['ကြက်ဥ', 'ခရမ်းချဉ်သီး', 'ကြက်သွန်နီ', 'ငရုတ်သီးစိမ်း', 'နံနံပင်'],
    ingredientsEn: ['Eggs', 'Tomato', 'Onion', 'Green Chili', 'Coriander'],
    cuisine: 'မြန်မာဟင်း',
    imageEmoji: '🍳',
  },
  {
    id: 'chicken-potato',
    country: 'my',
    countryFlag: '🇲🇲',
    titleMy: 'ကြက်သား + အာလူး + မဆလာ',
    titleEn: 'Chicken & Potato Curry',
    descriptionMy: 'မဆလာနံ့သင်းသင်းဖြင့် အနှစ်ပျစ်ပျစ် မြန်မာ့ရိုးရာ ကြက်သားအာလူးဆီပြန်ဟင်း',
    ingredients: ['ကြက်သား', 'အာလူး', 'ကြက်သွန်နီ', 'ကြက်သွန်ဖြူ', 'ဂျင်း', 'မဆလာ'],
    ingredientsEn: ['Chicken', 'Potato', 'Onion', 'Garlic', 'Ginger', 'Masala'],
    cuisine: 'ဆီပြန်ဟင်း',
    imageEmoji: '🍗',
  },
  {
    id: 'thai-tom-yum',
    country: 'th',
    countryFlag: '🇹🇭',
    titleMy: 'ပုစွန် + စပါးလင် + မှို + သံပရာသီး (ထိုင်း)',
    titleEn: 'Tom Yum Prawn & Mushrooms (Thailand)',
    descriptionMy: 'စပါးလင်၊ ရှောက်ဘီလူးရွက်နှင့် သံပရာရည်ဖြင့် သင်းပျံ့စပ်ချဉ်သော ထိုင်းရိုးရာ တုန်ယမ်းဟင်းချို',
    ingredients: ['ပုစွန်', 'မှို', 'စပါးလင်', 'ရှောက်ဘီလူးရွက်', 'သံပရာသီး', 'ငရုတ်သီးစိမ်း'],
    ingredientsEn: ['Prawn', 'Mushrooms', 'Lemongrass', 'Kaffir Lime Leaf', 'Lime', 'Chili'],
    cuisine: 'ထိုင်းဟင်း',
    imageEmoji: '🦐',
  },
  {
    id: 'thai-pad-kra-pao',
    country: 'th',
    countryFlag: '🇹🇭',
    titleMy: 'ကြက်သား + ပင်စိမ်း + ငရုတ်သီးစိမ်း (ထိုင်း)',
    titleEn: 'Thai Holy Basil Chicken (Pad Kra Pao)',
    descriptionMy: 'ထိုင်းစတိုင် ပင်စိမ်းမွှေးမွှေး စပ်စပ်ကြော်နှင့် ကြက်ဥကြော်',
    ingredients: ['ကြက်သား', 'ပင်စိမ်းရွက်', 'ကြက်သွန်ဖြူ', 'ငရုတ်သီးစိမ်း', 'ကြက်ဥ'],
    ingredientsEn: ['Chicken', 'Holy Basil', 'Garlic', 'Green Chili', 'Egg'],
    cuisine: 'ထိုင်းဟင်း',
    imageEmoji: '🌿',
  },
  {
    id: 'china-mapo-tofu',
    country: 'zh',
    countryFlag: '🇨🇳',
    titleMy: 'တို့ဟူး + ဝက်သားစင်းကော + ဂျင်း (တရုတ်)',
    titleEn: 'Mapo Tofu & Minced Pork (China)',
    descriptionMy: 'စီချွမ်ဒေသ၏ လျှာထုံမွှေးစပ် အနှစ်ပျစ်ပျစ် တရုတ်ရိုးရာ မာပိုတို့ဟူးဟင်း',
    ingredients: ['တို့ဟူး', 'ဝက်သား', 'ကြက်သွန်ဖြူ', 'ဂျင်း', 'ငရုတ်သီးစိမ်း', 'ကြက်သွန်မြိတ်'],
    ingredientsEn: ['Tofu', 'Minced Pork', 'Garlic', 'Ginger', 'Chili', 'Scallion'],
    cuisine: 'တရုတ်ဟင်း',
    imageEmoji: '🍲',
  },
  {
    id: 'cambodia-lok-lak',
    country: 'km',
    countryFlag: '🇰🇭',
    titleMy: 'အမဲသား + ငရုတ်ကောင်းနက် + သံပရာသီး (ကမ္ဘောဒီးယား)',
    titleEn: 'Beef Lok Lak with Lime Pepper (Cambodia)',
    descriptionMy: 'ခမာရိုးရာ ငရုတ်ကောင်းနက်နှင့် သံပရာရည်တို့ဖြင့် အမဲသားတုံးကြော်',
    ingredients: ['အမဲသား', 'ငရုတ်ကောင်း', 'သံပရာသီး', 'ကြက်သွန်ဖြူ', 'ခရမ်းချဉ်သီး', 'ကြက်သွန်နီ'],
    ingredientsEn: ['Beef', 'Black Pepper', 'Lime', 'Garlic', 'Tomato', 'Onion'],
    cuisine: 'ကမ္ဘောဒီးယားဟင်း',
    imageEmoji: '🥩',
  },
  {
    id: 'laos-larb',
    country: 'lo',
    countryFlag: '🇱🇦',
    titleMy: 'ကြက်သား + ပူဒီနာ + သံပရာသီး + ဆန်လှော် (လာအို)',
    titleEn: 'Lao Herb Minced Chicken Larb (Laos)',
    descriptionMy: 'ဆန်လှော်မှုန့်၊ ပူဒီနာရွက်တို့ဖြင့် သင်းပျံ့လန်းဆန်းသော လာအိုအမျိုးသားရိုးရာ အသားသုပ်',
    ingredients: ['ကြက်သား', 'ပူဒီနာ', 'နံနံပင်', 'သံပရာသီး', 'ငရုတ်သီးစိမ်း'],
    ingredientsEn: ['Chicken', 'Mint', 'Coriander', 'Lime', 'Green Chili'],
    cuisine: 'လာအိုဟင်း',
    imageEmoji: '🥗',
  },
  {
    id: 'spain-tortilla',
    country: 'es',
    countryFlag: '🇪🇸',
    titleMy: 'ကြက်ဥ + အာလူး + ကြက်သွန်နီ (စပိန်)',
    titleEn: 'Spanish Potato Omelette (Spain)',
    descriptionMy: 'အာလူး၊ ကြက်သွန်နီတို့ကို သံလွင်ဆီဖြင့် အိစက်နူးညံ့စွာ ဖုတ်ကြော်ထားသော စပိန်ရိုးရာ ကြက်ဥကြော်',
    ingredients: ['ကြက်ဥ', 'အာလူး', 'ကြက်သွန်နီ', 'ဆား', 'ဆီ'],
    ingredientsEn: ['Eggs', 'Potato', 'Onion', 'Salt', 'Olive Oil'],
    cuisine: 'စပိန်ဟင်း',
    imageEmoji: '🥘',
  },
];

export const POPULAR_INGREDIENTS = [
  { nameMy: 'ကြက်သား', nameEn: 'Chicken', category: 'meat' },
  { nameMy: 'ဝက်သား', nameEn: 'Pork', category: 'meat' },
  { nameMy: 'ငါး', nameEn: 'Fish', category: 'meat' },
  { nameMy: 'ပုစွန်', nameEn: 'Prawn', category: 'meat' },
  { nameMy: 'ကြက်ဥ', nameEn: 'Egg', category: 'meat' },
  { nameMy: 'အမဲသား', nameEn: 'Beef', category: 'meat' },
  { nameMy: 'အာလူး', nameEn: 'Potato', category: 'veg' },
  { nameMy: 'ခရမ်းချဉ်သီး', nameEn: 'Tomato', category: 'veg' },
  { nameMy: 'ကန်စွန်းရွက်', nameEn: 'Water spinach', category: 'veg' },
  { nameMy: 'ခရမ်းသီး', nameEn: 'Eggplant', category: 'veg' },
  { nameMy: 'ဂေါ်ဖီ', nameEn: 'Cabbage', category: 'veg' },
  { nameMy: 'မုန်လာဥနီ', nameEn: 'Carrot', category: 'veg' },
  { nameMy: 'ပဲသီး', nameEn: 'Long beans', category: 'veg' },
  { nameMy: 'မှို', nameEn: 'Mushroom', category: 'veg' },
  { nameMy: 'တို့ဟူး', nameEn: 'Tofu', category: 'veg' },
  { nameMy: 'ကြက်သွန်နီ', nameEn: 'Shallot/Onion', category: 'aromatic' },
  { nameMy: 'ကြက်သွန်ဖြူ', nameEn: 'Garlic', category: 'aromatic' },
  { nameMy: 'ဂျင်း', nameEn: 'Ginger', category: 'aromatic' },
  { nameMy: 'ငရုတ်သီးစိမ်း', nameEn: 'Green Chili', category: 'aromatic' },
  { nameMy: 'နံနံပင်', nameEn: 'Coriander', category: 'aromatic' },
  { nameMy: 'စပါးလင်', nameEn: 'Lemongrass', category: 'aromatic' },
  { nameMy: 'ပင်စိမ်းရွက်', nameEn: 'Holy Basil', category: 'aromatic' },
  { nameMy: 'သံပရာသီး', nameEn: 'Lime', category: 'aromatic' },
];

export const DEFAULT_PANTRY_STAPLES = [
  { id: 'oil', nameMy: 'ဆီ', nameEn: 'Cooking Oil', checked: true },
  { id: 'salt', nameMy: 'ဆား', nameEn: 'Salt', checked: true },
  { id: 'seasoning', nameMy: 'ဟင်းခတ်မှုန့်', nameEn: 'Seasoning powder', checked: true },
  { id: 'fish-sauce', nameMy: 'ငံပြာရည်', nameEn: 'Fish sauce', checked: true },
  { id: 'turmeric', nameMy: 'နနွင်းမှုန့်', nameEn: 'Turmeric', checked: true },
  { id: 'chili-powder', nameMy: 'ငရုတ်သီးမှုန့်', nameEn: 'Chili powder', checked: true },
  { id: 'soy-sauce', nameMy: 'ပဲငံပြာရည်', nameEn: 'Soy sauce', checked: true },
  { id: 'masala', nameMy: 'မဆလာ', nameEn: 'Garam Masala', checked: false },
];
