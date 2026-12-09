import { Recipe, RecipeIngredient, RecipeStep } from '../types';
import { enrichRecipeWithCalories } from '../utils/calorieCalculator';
import {
  GuidedCountryId,
  GuidedStyleId,
  GuidedPersonaId,
  GuidedDishSeed,
  CountryStylePersonaMap,
} from './guided/types';
import { MYANMAR_DISHES, THAILAND_DISHES } from './guided/dishesMyTh';
import { CHINA_DISHES } from './guided/dishesZh';
import { CAMBODIA_DISHES } from './guided/dishesKm';
import { LAOS_DISHES } from './guided/dishesLo';
import { SPAIN_DISHES } from './guided/dishesEs';

export type { GuidedCountryId, GuidedStyleId, GuidedPersonaId, GuidedDishSeed };

export interface GuidedCountryMeta {
  id: GuidedCountryId;
  flag: string;
  nameMy: string;
  nameEn: string;
  nativeName: string;
  subtitleMy: string;
  subtitleEn: string;
}

export interface GuidedStyleMeta {
  id: GuidedStyleId;
  labelMy: string;
  labelEn: string;
  categoryMy: string;
  categoryEn: string;
  descMy: string;
  descEn: string;
  generatorCuisineType: string;
}

export interface GuidedPersonaMeta {
  id: GuidedPersonaId;
  labelMy: string;
  labelEn: string;
  badgeMy: string;
  badgeEn: string;
  descMy: string;
  descEn: string;
}

export const GUIDED_COUNTRIES: GuidedCountryMeta[] = [
  {
    id: 'th',
    flag: '🇹🇭',
    nameMy: 'ထိုင်း (Thailand)',
    nameEn: 'Thailand',
    nativeName: 'อาหารไทย',
    subtitleMy: 'တုံယမ်း၊ ဖက်ကဖောင်းနဲ့ ထိုင်းဟင်းလျာများ',
    subtitleEn: 'Vibrant Thai stir-fries, fragrant curries, and zesty salads',
  },
  {
    id: 'my',
    flag: '🇲🇲',
    nameMy: 'မြန်မာ (Myanmar)',
    nameEn: 'Myanmar',
    nativeName: 'မြန်မာဟင်း',
    subtitleMy: 'အိမ်ချက် ဆီပြန်၊ ဟင်းချိုနဲ့ အသုပ်များ',
    subtitleEn: 'Comforting Burmese home-style curries, broths, and salads',
  },
  {
    id: 'es',
    flag: '🇪🇸',
    nameMy: 'Spain (စပိန်)',
    nameEn: 'Spain',
    nativeName: 'España',
    subtitleMy: 'ပဲအဲလား၊ တော်တီလာနဲ့ သံလွင်ဆီဟင်းများ',
    subtitleEn: 'Golden olive-oil classics, tortillas, soups, and braises',
  },
  {
    id: 'km',
    flag: '🇰🇭',
    nameMy: 'Cambodia (ကမ္ဘောဒီးယား)',
    nameEn: 'Cambodia',
    nativeName: 'ម្ហូបខ្មែរ',
    subtitleMy: 'စပါးလင်နဲ့ ခမာအိမ်ချက် ဟင်းလျာများ',
    subtitleEn: 'Aromatic kroeung dishes, lok lak, and traditional amok',
  },
  {
    id: 'lo',
    flag: '🇱🇦',
    nameMy: 'Lao (လာအို)',
    nameEn: 'Laos',
    nativeName: 'ອາຫານລາວ',
    subtitleMy: 'လာ့ဘ်အသုပ်၊ မဲခေါင်ဟင်းချိုနဲ့ ဟင်းပေါင်းများ',
    subtitleEn: 'Herb-forward larb salads, comforting broths, and mok',
  },
  {
    id: 'zh',
    flag: '🇨🇳',
    nameMy: 'တရုတ် (China)',
    nameEn: 'China',
    nativeName: '中华料理',
    subtitleMy: 'မီးပြင်းကြော်၊ ဟင်းချိုနွေးနွေးနဲ့ နှပ်ဟင်းများ',
    subtitleEn: 'Wok-seared classics, nourishing soups, and braised favorites',
  },
];

export const GUIDED_STYLES: GuidedStyleMeta[] = [
  {
    id: 'fry',
    labelMy: 'အကြော်',
    labelEn: 'Stir-Fry & Crispy',
    categoryMy: 'အကြော်',
    categoryEn: 'Stir-Fry',
    descMy: 'မီးပြင်းပြင်းနဲ့ မြန်မြန်ဆန်ဆန် ကြော်စားနိုင်တဲ့ ဟင်းလျာများ',
    descEn: 'Quick wok-tossed, pan-seared, and crisp fried favorites.',
    generatorCuisineType: 'အကြော် (Stir-fry / Crispy)',
  },
  {
    id: 'soup',
    labelMy: 'အပြုတ်',
    labelEn: 'Soup & Broth',
    categoryMy: 'အပြုတ် / ဟင်းချို',
    categoryEn: 'Soup & Broth',
    descMy: 'ပူပူနွေးနွေးနဲ့ ရင်ချောင်စေတဲ့ ဟင်းချိုနဲ့ ချဉ်ရည်ဟင်းများ',
    descEn: 'Warming clear broths, herbal soups, and noodle bowls.',
    generatorCuisineType: 'အပြုတ် / ဟင်းချို (Soup & Broth)',
  },
  {
    id: 'salad',
    labelMy: 'အသုပ်',
    labelEn: 'Fresh Salad',
    categoryMy: 'အသုပ်',
    categoryEn: 'Salad',
    descMy: 'လန်းဆန်းပြီး ချဉ်ငံစပ် အရသာပြည့်စုံတဲ့ အသုပ်များ',
    descEn: 'Crisp, tangy, herb-packed tossed salads ready fast.',
    generatorCuisineType: 'အသုပ် (Salad)',
  },
  {
    id: 'curry',
    labelMy: 'Curry',
    labelEn: 'Curry & Braise',
    categoryMy: 'Curry / ဟင်းနှပ်',
    categoryEn: 'Curry',
    descMy: 'ထမင်းနဲ့ မြိန်မြိန်ယှက်ယှက် စားကောင်းတဲ့ အနှစ်ဟင်းများ',
    descEn: 'Rich curries and savory slow-simmered sauces for warm rice.',
    generatorCuisineType: 'Curry / ဟင်း (Curry & Braise)',
  },
];

export const GUIDED_PERSONAS: GuidedPersonaMeta[] = [
  {
    id: 'student',
    labelMy: 'ကျောင်းသား',
    labelEn: 'Student',
    badgeMy: 'လွယ်ကူ · လျင်မြန် · စရိတ်သက်သာ',
    badgeEn: 'Quick · Easy · Budget-Friendly',
    descMy: 'ပါဝင်ပစ္စည်းနည်းနည်းနဲ့ အချိန်တိုအတွင်း လွယ်လွယ်ကူကူ ချက်နိုင်တဲ့ ဟင်း ၁၀ မျိုး',
    descEn: '10 fast, practical dishes with minimal ingredients and short prep.',
  },
  {
    id: 'homemaker',
    labelMy: 'အိမ်ရှင်မ',
    labelEn: 'Homemaker',
    badgeMy: 'ဖွယ်ဖွယ်ရာရာ · အိမ်ထမင်းဝိုင်းစုံ',
    badgeEn: 'Rich · Wholesome · Family Table',
    descMy: 'မိသားစု ထမင်းဝိုင်းအတွက် အနှစ်အရသာပြည့်စုံပြီး ဖွယ်ဖွယ်ရာရာ ချက်နိုင်တဲ့ ဟင်း ၁၀ မျိုး',
    descEn: '10 comforting, full-flavored family dishes crafted with care.',
  },
];

const DISH_LIBRARY: Record<GuidedCountryId, CountryStylePersonaMap> = {
  my: MYANMAR_DISHES,
  th: THAILAND_DISHES,
  zh: CHINA_DISHES,
  km: CAMBODIA_DISHES,
  lo: LAOS_DISHES,
  es: SPAIN_DISHES,
};

function buildIngredientsForSeed(
  seed: GuidedDishSeed,
  style: GuidedStyleId,
  persona: GuidedPersonaId
): RecipeIngredient[] {
  const isStudent = persona === 'student';
  const mainIngredients: RecipeIngredient[] = seed.ingredientsMy.map((itemMy, idx) => {
    const itemEn = seed.ingredientsEn[idx] || itemMy;
    const isFirst = idx === 0;
    return {
      itemMy,
      itemEn,
      amount: isFirst
        ? isStudent
          ? '၁၅၀ ဂရမ်'
          : '၃၀၀ ဂရမ်'
        : isStudent
        ? 'အနည်းငယ်'
        : 'သင့်တင့်ရုံ',
      amountEn: isFirst ? (isStudent ? '150 g' : '300 g') : isStudent ? 'Small portion' : 'To taste',
      isPantryStaple: false,
    };
  });

  const styleStaples: Record<GuidedStyleId, RecipeIngredient[]> = {
    fry: [
      {
        itemMy: 'ဟင်းချက်ဆီ',
        itemEn: 'Cooking oil',
        amount: isStudent ? 'စားပွဲတင်ဇွန်း ၁ ဇွန်း' : 'စားပွဲတင်ဇွန်း ၂ ဇွန်း',
        amountEn: isStudent ? '1 tbsp' : '2 tbsp',
        isPantryStaple: true,
      },
      {
        itemMy: 'ဆားနှင့် ဟင်းခတ်မှုန့်',
        itemEn: 'Salt & seasoning',
        amount: 'သင့်တင့်ရုံ',
        amountEn: 'To taste',
        isPantryStaple: true,
      },
    ],
    soup: [
      {
        itemMy: 'သောက်ရေသန့် သို့မဟုတ် ပြုတ်ရည်',
        itemEn: 'Water or light stock',
        amount: isStudent ? '၂ ခွက် (500 ml)' : '၄ ခွက် (1 L)',
        amountEn: isStudent ? '500 ml (2 cups)' : '1 L (4 cups)',
        isPantryStaple: true,
      },
      {
        itemMy: 'ဆားနှင့် ငရုတ်ကောင်း',
        itemEn: 'Salt & black pepper',
        amount: 'သင့်တင့်ရုံ',
        amountEn: 'To taste',
        isPantryStaple: true,
      },
    ],
    salad: [
      {
        itemMy: 'ငံပြာရည် / ပဲငံပြာရည်နှင့် ဆား',
        itemEn: 'Fish sauce or sea salt',
        amount: 'စားပွဲတင်ဇွန်း ၁ ဇွန်း',
        amountEn: '1 tbsp',
        isPantryStaple: true,
      },
      {
        itemMy: 'ကြက်သွန်ဆီချက် / သံလွင်ဆီ',
        itemEn: 'Fragrant oil / olive oil',
        amount: 'လက်ဖက်ရည်ဇွန်း ၂ ဇွန်း',
        amountEn: '2 tsp',
        isPantryStaple: true,
      },
    ],
    curry: [
      {
        itemMy: 'ဆီနှင့် နနွင်း / ဟင်းခတ်မှုန့်',
        itemEn: 'Oil & aromatic spices',
        amount: isStudent ? 'စားပွဲတင်ဇွန်း ၁.၅ ဇွန်း' : 'စားပွဲတင်ဇွန်း ၃ ဇွန်း',
        amountEn: isStudent ? '1.5 tbsp' : '3 tbsp',
        isPantryStaple: true,
      },
      {
        itemMy: 'ဆားနှင့် ရေနွေး',
        itemEn: 'Salt & warm water',
        amount: 'သင့်တင့်ရုံ',
        amountEn: 'As needed',
        isPantryStaple: true,
      },
    ],
  };

  return [...mainIngredients, ...styleStaples[style]];
}

function buildStepsForSeed(
  seed: GuidedDishSeed,
  country: GuidedCountryMeta,
  style: GuidedStyleId,
  persona: GuidedPersonaId
): RecipeStep[] {
  const prepTime = Math.max(2, seed.prepMin);
  const cookTime = Math.max(2, seed.cookMin);
  const mainMy = seed.ingredientsMy[0] || 'အဓိကပစ္စည်း';
  const mainEn = seed.ingredientsEn[0] || 'main ingredient';
  const secMy = seed.ingredientsMy.slice(1).join('၊ ') || 'အမွှေးအကြိုင်များ';
  const secEn = seed.ingredientsEn.slice(1).join(', ') || 'aromatics';
  const aromMy = seed.ingredientsMy[1] || 'ကြက်သွန်';
  const aromEn = seed.ingredientsEn[1] || 'garlic & aromatics';

  if (style === 'fry') {
    const s1My = {
      title: 'ပစ္စည်းများ လှီးဖြတ်ပြင်ဆင်ခြင်း',
      instruction: `${mainMy} နှင့် ${secMy} တို့ကို သန့်စင်ဆေးကြောပြီး ချက်ရလွယ်ကူမည့် အရွယ်တော် လှီးဖြတ်ထားပါ။`,
      tip:
        persona === 'student'
          ? 'မကြော်ခင် ပစ္စည်းအားလုံးကို ပန်းကန်တစ်ချပ်ထဲ အသင့်စုထားရင် ကြော်ချိန် မတူးစေပါဘူး။'
          : 'ရေစစ်အောင် ခါထားမှ မီးဖိုပေါ်တင်တဲ့အခါ ကြွပ်ပြီး အနံ့ပိုမွှေးပါတယ်။',
    };
    const s1En = {
      title: 'Prep ingredients',
      instruction: `Wash and cut ${mainEn} and ${secEn} into even bite-sized pieces so everything cooks uniformly.`,
      tip: 'Pat ingredients dry and line them up beside the stove before heating the pan.',
    };
    const s2My = {
      title: 'ဆီသတ်ပြီး အနံ့မွှေးထုတ်ခြင်း',
      instruction: `ဒယ်အိုးထဲ ဆီပူလာလျှင် အမွှေးအကြိုင် (${aromMy}) ကို ရွှေအိုရောင်သန်းပြီး အနံ့မွှေးလာအောင် မီးအနေတော်ဖြင့် ဆီသတ်ပါ။`,
    };
    const s2En = {
      title: 'Sear aromatics',
      instruction: `Warm cooking oil over medium-high heat and sauté the aromatics (${aromEn}) until fragrant.`,
    };
    const s3My = {
      title: `${country.nameMy}စတိုင် မီးပြင်းပြင်း ကြော်ခြင်း`,
      instruction: `${mainMy} ကို ထည့်ပြီး နှံ့စပ်အောင် မွှေကြော်ပါ။ ဆား၊ ဟင်းခတ်မှုန့်နှင့် တွဲဖက်ဆော့စ်များ ထည့်၍ အရသာဝင်အောင် ကြော်ပေးပါ။`,
    };
    const s3En = {
      title: `${country.nameEn}-style stir-fry`,
      instruction: `Add ${mainEn} and toss briskly with seasonings and sauces until cooked through and nicely caramelized.`,
    };
    const s4My = {
      title: 'အရသာမြည်းပြီး ပူပူနွေးနွေး တည်ခင်းခြင်း',
      instruction: 'အရသာ အငန်အချို မြည်းစမ်းပြီး မီးပိတ်ကာ ထမင်းပူပူလေးနှင့် တွဲဖက်သုံးဆောင်နိုင်ပါပြီ။',
    };
    const s4En = {
      title: 'Taste and serve hot',
      instruction: 'Check seasoning, turn off the heat, and serve immediately alongside steaming rice.',
    };

    return [
      {
        stepNumber: 1,
        ...s1My,
        titleEn: s1En.title,
        instructionEn: s1En.instruction,
        tipEn: s1En.tip,
        timerMinutes: prepTime,
        translations: {
          my: s1My,
          en: s1En,
          th: {
            title: 'เตรียมและหั่นวัตถุดิบ',
            instruction: `ล้างและหั่น ${mainEn} และ ${secEn} เป็นชิ้นพอดีคำให้สุกสม่ำเสมอกัน`,
            tip: 'ซับน้ำให้แห้งและจัดวางวัตถุดิบข้างเตาก่อนตั้งกระทะเพื่อความรวดเร็ว',
          },
          zh: {
            title: '备料与切配',
            instruction: `将 ${mainEn} 和 ${secEn} 洗净并切成大小均匀的块或片，方便受热均匀。`,
            tip: '下锅前先沥干水分，备齐在灶台旁可防止炒糊。',
          },
          km: {
            title: 'រៀបចំ និងហាន់គ្រឿងផ្សំ',
            instruction: `លាងសម្អាត និងហាន់ ${mainEn} និង ${secEn} ជាដុំតូចៗស្មើគ្នាដើម្បីឆ្អិនល្អ។`,
            tip: 'ជូតឬសម្រក់ទឹកឱ្យស្ងួតមុនពេលដាក់ឆា ដើម្បីឱ្យមានក្លិនឈ្ងុយ។',
          },
          lo: {
            title: 'ກະກຽມ ແລະ ຊອຍວັດຖຸດິບ',
            instruction: `ລ້າງ ແລະ ຊອຍ ${mainEn} ແລະ ${secEn} ເປັນຕ່ອນພໍດີຄຳໃຫ້ສຸກສະໝ່ຳສະເໝີ.`,
            tip: 'ສະເດັດນ້ຳໃຫ້ແຫ້ງກ່ອນນຳລົງຂົ້ວ ເພື່ອໃຫ້ຫອມ ແລະ ກອບ.',
          },
          es: {
            title: 'Preparar los ingredientes',
            instruction: `Lava y corta ${mainEn} y ${secEn} en trozos uniformes del tamaño de un bocado.`,
            tip: 'Seca bien los ingredientes antes de saltearlos para lograr un mejor dorado.',
          },
        },
      },
      {
        stepNumber: 2,
        ...s2My,
        titleEn: s2En.title,
        instructionEn: s2En.instruction,
        timerMinutes: Math.max(2, Math.round(cookTime * 0.3)),
        translations: {
          my: s2My,
          en: s2En,
          th: {
            title: 'เจียวเครื่องหอมในกระทะ',
            instruction: `ตั้งน้ำมันไฟกลางค่อนข้างแรงแล้วผัดเครื่องหอม (${aromEn}) จนส่งกลิ่นหอมฟุ้ง`,
          },
          zh: {
            title: '爆香配料',
            instruction: `热锅凉油转中大火，下入配料（${aromEn}）翻炒出浓郁香味。`,
          },
          km: {
            title: 'បំពងគ្រឿងក្រអូប',
            instruction: `ដាក់ប្រេងឆាឱ្យក្តៅ រួចលីងគ្រឿងក្រអូប (${aromEn}) រហូតដល់មានក្លិនឈ្ងុយ។`,
          },
          lo: {
            title: 'ຈຽວເຄື່ອງຫອມໃຫ້ຫອມ',
            instruction: `ອຸ່ນນ້ຳມັນດ້ວຍໄຟກາງແລ້ວຂົ້ວເຄື່ອງຫອມ (${aromEn}) ຈົນມີກິ່ນຫອມ.`,
          },
          es: {
            title: 'Sofreír los aromáticos',
            instruction: `Calienta aceite a fuego medio-alto y saltea los aromáticos (${aromEn}) hasta que desprendan aroma.`,
          },
        },
      },
      {
        stepNumber: 3,
        ...s3My,
        titleEn: s3En.title,
        instructionEn: s3En.instruction,
        timerMinutes: Math.max(3, Math.round(cookTime * 0.7)),
        translations: {
          my: s3My,
          en: s3En,
          th: {
            title: `ผัดไฟแรงสไตล์${country.nameEn}`,
            instruction: `ใส่ ${mainEn} ลงผัดเร็วๆ พร้อมซอสและเครื่องปรุงรสจนสุกหอมและเข้าเนื้อ`,
          },
          zh: {
            title: `${country.nameEn}风味大火快炒`,
            instruction: `倒入 ${mainEn}，加入调味料和酱汁大火快速翻炒至熟透入味。`,
          },
          km: {
            title: `ឆាភ្លើងខ្លាំងបែប ${country.nameEn}`,
            instruction: `បន្ថែម ${mainEn} និងគ្រឿងទេស រួចឆាឱ្យសព្វរហូតដល់ឆ្អិនល្អ និងចូលជាតិ។`,
          },
          lo: {
            title: `ຂົ້ວໄຟແຮງສະໄຕລ໌ ${country.nameEn}`,
            instruction: `ໃສ່ ${mainEn} ລົງຂົ້ວພ້ອມເຄື່ອງປຸງ ແລະ ຊອສຈົນສຸກຫອມເຂົ້າກັນດີ.`,
          },
          es: {
            title: `Salteado al estilo ${country.nameEn}`,
            instruction: `Añade ${mainEn} y saltea rápidamente con los condimentos y salsas hasta que quede tierno y dorado.`,
          },
        },
      },
      {
        stepNumber: 4,
        ...s4My,
        titleEn: s4En.title,
        instructionEn: s4En.instruction,
        timerMinutes: 1,
        translations: {
          my: s4My,
          en: s4En,
          th: {
            title: 'ชิมรสและเสิร์ฟร้อนๆ',
            instruction: 'ชิมและปรับรสตามชอบ ปิดเตา แล้วตักเสิร์ฟคู่ข้าวสวยร้อนๆ ได้ทันที',
          },
          zh: {
            title: '试味出锅装盘',
            instruction: '尝一下咸淡并微调口味，关火盛盘，趁热搭配米饭享用。',
          },
          km: {
            title: 'ភ្លក់រសជាតិ និងដួសដាក់ចានក្តៅៗ',
            instruction: 'ភ្លក់មើលរសជាតិឱ្យល្មម បិទភ្លើង រួចដួសទទួលទានជាមួយបាយសក្តៅៗ។',
          },
          lo: {
            title: 'ຊີມລົດຊາດ ແລະ ເສີບຮ້ອນໆ',
            instruction: 'ຊີມລົດຊາດຕາມໃຈມັກ, ປິດໄຟ ແລະ ຕັກເສີບພ້ອມເຂົ້າສວຍຮ້ອນໆ.',
          },
          es: {
            title: 'Probar y servir caliente',
            instruction: 'Rectifica la sazón, apaga el fuego y sirve de inmediato acompañado de arroz caliente.',
          },
        },
      },
    ];
  }

  if (style === 'soup') {
    const s1My = {
      title: 'ဟင်းချိုပစ္စည်းများ ပြင်ဆင်ခြင်း',
      instruction: `${mainMy} နှင့် ${secMy} တို့ကို သန့်စင်အောင် ဆေးကြောပြီး အနေတော် အတုံးလေးများ လှီးထားပါ။`,
    };
    const s1En = {
      title: 'Prepare broth ingredients',
      instruction: `Clean and slice ${mainEn} and ${secEn} into spoon-friendly pieces.`,
    };
    const s2My = {
      title: 'ဟင်းရည်အခြေခံ တည်ခြင်း',
      instruction: `အိုးထဲ ရေ သို့မဟုတ် ပြုတ်ရည်ထည့်၍ ${aromMy} များထည့်ကာ ဆူပွက်လာအောင် တည်ပါ။`,
    };
    const s2En = {
      title: 'Build the aromatic base',
      instruction: `Bring water or light stock to a gentle boil with ${aromEn} to infuse flavor.`,
    };
    const s3My = {
      title: 'အဓိကပစ္စည်းများ ထည့်ပြုတ်ခြင်း',
      instruction: `${mainMy} နှင့် ကျန်ဟင်းသီးဟင်းရွက်များ ထည့်ကာ နူးအိပြီး အရသာချိုစိမ့်လာသည်အထိ မီးအနေတော်ဖြင့် ဆက်တည်ပါ။`,
      tip:
        persona === 'homemaker'
          ? 'အမြှုပ်လေးတွေ ခပ်ထုတ်ပေးရင် ဟင်းရည်ပိုကြည်ပြီး သန့်ရှင်းချိုမြိန်ပါတယ်။'
          : 'အဖုံးအုပ်တည်ရင် ရေမြန်မြန်ဆူပြီး ချက်ချိန်သက်သာစေပါတယ်။',
    };
    const s3En = {
      title: 'Simmer main ingredients',
      instruction: `Add ${mainEn} and remaining items; simmer gently until tender and the broth tastes rich and balanced.`,
      tip: 'Skim any surface foam for a crystal-clear, clean-tasting broth.',
    };
    const s4My = {
      title: 'အရသာညှိပြီး ပူပူနွေးနွေး သုံးဆောင်ခြင်း',
      instruction: 'ဆား၊ ငရုတ်ကောင်းနှင့် လတ်ဆတ်သော အမွှေးရွက်များ အုပ်၍ ပန်းကန်လုံးထဲ ခပ်ထည့်သုံးဆောင်ပါ။',
    };
    const s4En = {
      title: 'Season and serve warm',
      instruction: 'Adjust salt and pepper, scatter fresh herbs on top, and ladle hot into bowls.',
    };

    return [
      {
        stepNumber: 1,
        ...s1My,
        titleEn: s1En.title,
        instructionEn: s1En.instruction,
        timerMinutes: prepTime,
        translations: {
          my: s1My,
          en: s1En,
          th: {
            title: 'เตรียมวัตถุดิบสำหรับต้ม',
            instruction: `ล้างและหั่น ${mainEn} และ ${secEn} เป็นชิ้นขนาดพอดีคำ`,
          },
          zh: {
            title: '清洗并准备汤料',
            instruction: `将 ${mainEn} 和 ${secEn} 洗净，切成易于入口的小块。`,
          },
          km: {
            title: 'រៀបចំគ្រឿងផ្សំសម្រាប់ស៊ុប',
            instruction: `លាងសម្អាត និងហាន់ ${mainEn} និង ${secEn} ជាដុំល្មមសមរម្យ។`,
          },
          lo: {
            title: 'ຕຽມວັດຖຸດິບສຳລັບແກງ',
            instruction: `ລ້າງ ແລະ ຊອຍ ${mainEn} ແລະ ${secEn} ເປັນຕ່ອນພໍດີຄຳ.`,
          },
          es: {
            title: 'Preparar los ingredientes del caldo',
            instruction: `Lava y corta ${mainEn} y ${secEn} en trozos cómodos para la cuchara.`,
          },
        },
      },
      {
        stepNumber: 2,
        ...s2My,
        titleEn: s2En.title,
        instructionEn: s2En.instruction,
        timerMinutes: Math.max(3, Math.round(cookTime * 0.4)),
        translations: {
          my: s2My,
          en: s2En,
          th: {
            title: 'ต้มน้ำซุปสมุนไพรตั้งต้น',
            instruction: `ต้มน้ำเปล่าหรือน้ำสต๊อกให้เดือดอ่อนๆ พร้อมใส่ ${aromEn} เพื่อให้กลิ่นหอม`,
          },
          zh: {
            title: '熬煮高汤底味',
            instruction: `锅中加入清水或高汤烧开，放入 ${aromEn} 煮出清香底味。`,
          },
          km: {
            title: 'ដាំទឹកស៊ុបឱ្យមានក្លិនឈ្ងុយ',
            instruction: `ដាំទឹក ឬទឹកស៊ុបឱ្យពុះស្រាលៗ រួចដាក់ ${aromEn} ដើម្បីបង្កើនរសជាតិ។`,
          },
          lo: {
            title: 'ຕົ້ມນ້ຳແກງໃຫ້ຫອມ',
            instruction: `ຕົ້ມນ້ຳສະອາດ ຫຼື ນ້ຳສະຕັອກໃຫ້ຟົດພ້ອມໃສ່ ${aromEn} ເພື່ອໃຫ້ໄດ້ກິ່ນຫອມ.`,
          },
          es: {
            title: 'Preparar la base aromática',
            instruction: `Lleva el agua o caldo suave a ebullición con ${aromEn} para infusionar el sabor.`,
          },
        },
      },
      {
        stepNumber: 3,
        ...s3My,
        titleEn: s3En.title,
        instructionEn: s3En.instruction,
        tipEn: s3En.tip,
        timerMinutes: Math.max(4, Math.round(cookTime * 0.6)),
        translations: {
          my: s3My,
          en: s3En,
          th: {
            title: 'เคี่ยววัตถุดิบหลักให้นุ่มหวาน',
            instruction: `ใส่ ${mainEn} และส่วนผสมที่เหลือลงเคี่ยวไฟอ่อนจนสุกนุ่มและน้ำซุปกลมกล่อม`,
            tip: 'หมั่นช้อนฟองออกเพื่อให้น้ำซุปใสสะอาดและรสชาติละมุน',
          },
          zh: {
            title: '放入主料小火慢炖',
            instruction: `加入 ${mainEn} 和其余食材，转中小火慢煮至软嫩、汤汁鲜美浓醇。`,
            tip: '及时撇去表面浮沫，可以让汤底更加清澈甘甜。',
          },
          km: {
            title: 'រម្ងាស់គ្រឿងផ្សំសំខាន់ៗឱ្យឆ្អិនផុយ',
            instruction: `ដាក់ ${mainEn} និងបន្លែផ្សេងទៀត រម្ងាស់ដោយភ្លើងល្មមរហូតដល់ឆ្អិនផុយ និងទឹកស៊ុបផ្អែមឆ្ងាញ់។`,
            tip: 'ដួសពពុះចេញដើម្បីឱ្យទឹកស៊ុបថ្លាស្អាត និងមានរសជាតិឆ្ងាញ់។',
          },
          lo: {
            title: 'ຕົ້ມວັດຖຸດິບຫຼັກໃຫ້ເປື່ອຍນຸ່ມ',
            instruction: `ໃສ່ ${mainEn} ແລະ ສ່ວນປະສົມທີ່ເຫຼືອລົງຕົ້ມໄຟກາງຈົນນຸ່ມ ແລະ ນ້ຳແກງຫວານກົມກ່ອມ.`,
            tip: 'ໝັ່ນຕັກຟອງອອກເພື່ອໃຫ້ນ້ຳແກງໃສສະອາດ.',
          },
          es: {
            title: 'Cocer a fuego lento los ingredientes principales',
            instruction: `Agrega ${mainEn} y el resto; cocina suavemente hasta que estén tiernos y el caldo equilibrado.`,
            tip: 'Retira la espuma de la superficie para conseguir un caldo limpio y claro.',
          },
        },
      },
      {
        stepNumber: 4,
        ...s4My,
        titleEn: s4En.title,
        instructionEn: s4En.instruction,
        timerMinutes: 1,
        translations: {
          my: s4My,
          en: s4En,
          th: {
            title: 'ปรุงรสและตักเสิร์ฟอุ่นๆ',
            instruction: 'ปรุงรสด้วยเกลือและพริกไทย โรยหน้าด้วยสมุนไพรสด แล้วตักใส่ชามเสิร์ฟร้อนๆ',
          },
          zh: {
            title: '调味后趁热盛碗',
            instruction: '调入适量盐与胡椒粉，撒上新鲜香草或葱花即可盛碗享用。',
          },
          km: {
            title: 'ផ្សំរសជាតិ និងដួសទទួលទានក្តៅៗ',
            instruction: 'បន្ថែមអំបិល និងម្រេចតាមចំណូល រួចរោយជីស្រស់ពីលើហើយដួសដាក់ចាន។',
          },
          lo: {
            title: 'ປຸງລົດ ແລະ ຕັກເສີບຮ້ອນໆ',
            instruction: 'ປຸງລົດດ້ວຍເກືອ ແລະ ພິກໄທ, ໂຮຍຜັກຫອມສົດແລ້ວຕັກໃສ່ຖ້ວຍ.',
          },
          es: {
            title: 'Sazonar y servir caliente',
            instruction: 'Ajusta sal y pimienta, espolvorea hierbas frescas y sirve bien caliente en cuencos.',
          },
        },
      },
    ];
  }

  if (style === 'salad') {
    const s1My = {
      title: 'လတ်ဆတ်ပစ္စည်းများ လှီးပြုတ်ပြင်ဆင်ခြင်း',
      instruction: `${mainMy} နှင့် ${secMy} တို့ကို ပါးပါးလှီး (သို့မဟုတ်) လိုအပ်ပါက ရေနွေးဖျော/ပြုတ်၍ အအေးခံထားပါ။`,
    };
    const s1En = {
      title: 'Prep fresh salad items',
      instruction: `Thinly slice (or quickly poach and cool if needed) ${mainEn} and ${secEn}.`,
    };
    const s2My = {
      title: 'အသုပ်ဆော့စ် (Dressing) စပ်ခြင်း',
      instruction: `ပန်းကန်လုံးတစ်ခုထဲတွင် ငံပြာရည်/ဆား၊ သံပရာရည်၊ ငရုတ်သီးနှင့် ${country.nameMy}စတိုင် ဟင်းခတ်များကို ချဉ်ငံစပ်အနေတော် စပ်ထားပါ။`,
    };
    const s2En = {
      title: 'Whisk tangy dressing',
      instruction: `Mix tangy lime/vinegar, savory seasoning, chili, and ${country.nameEn}-style aromatics in a bowl.`,
    };
    const s3My = {
      title: 'လက်ဖြင့် ဖွဖွနယ်သုပ်ခြင်း',
      instruction: 'ပြင်ဆင်ထားသော အသီးအရွက်/အသားနှင့် ဆော့စ်ကို ဇလုံထဲထည့်ပြီး ကြေမသွားအောင် ဖွဖွလေး နယ်သုပ်ပါ။',
      tip:
        persona === 'student'
          ? 'စားခါနီးမှ ဆော့စ်ဆမ်းနယ်ရင် ဟင်းရွက်တွေ ရေမထွက်ဘဲ ကြွပ်ကြွပ်လေး စားကောင်းပါတယ်။'
          : 'မြေပဲလှော် သို့မဟုတ် ကြက်သွန်ကြော်ကို စားခါနီးမှ အပေါ်ဖြူးရင် အရသာပိုစိမ့်ပါတယ်။',
    };
    const s3En = {
      title: 'Toss gently together',
      instruction: 'Combine all ingredients with the dressing and toss gently so fresh herbs stay crisp.',
      tip: 'Dress just before serving so crisp greens and crunchy toppings do not soften.',
    };
    const s4My = {
      title: 'တည်ခင်းသုံးဆောင်ခြင်း',
      instruction: 'ပန်းကန်ပြားထဲ လှလှပပ ထည့်ပြီး အမွှေးနံ့သာရွက်များ အုပ်ကာ ချက်ချင်းသုံးဆောင်ပါ။',
    };
    const s4En = {
      title: 'Plate and garnish',
      instruction: 'Transfer to a serving plate, top with fresh herbs, and serve right away.',
    };

    return [
      {
        stepNumber: 1,
        ...s1My,
        titleEn: s1En.title,
        instructionEn: s1En.instruction,
        timerMinutes: Math.max(4, prepTime),
        translations: {
          my: s1My,
          en: s1En,
          th: {
            title: 'เตรียมผักสดและลวกวัตถุดิบ',
            instruction: `ซอยบางๆ (หรือลวกสุกแล้วพักให้เย็น) สำหรับ ${mainEn} และ ${secEn}`,
          },
          zh: {
            title: '处理生鲜与配菜',
            instruction: `将 ${mainEn} 和 ${secEn} 切丝或薄片（肉类需先焯熟放凉）。`,
          },
          km: {
            title: 'រៀបចំបន្លែស្រស់ និងគ្រឿងញាំ',
            instruction: `ហាន់ស្តើងៗ ឬស្រុសទុកឱ្យត្រជាក់នូវ ${mainEn} និង ${secEn}។`,
          },
          lo: {
            title: 'ກະກຽມຜັກສົດ ແລະ ລວກວັດຖຸດິບ',
            instruction: `ຊອຍບາງໆ ຫຼື ລວກໃຫ້ສຸກແລ້ວພັກໃຫ້ເຢັນ ສຳລັບ ${mainEn} ແລະ ${secEn}.`,
          },
          es: {
            title: 'Preparar los ingredientes frescos',
            instruction: `Corta en láminas finas (o escalda y enfría si hace falta) ${mainEn} y ${secEn}.`,
          },
        },
      },
      {
        stepNumber: 2,
        ...s2My,
        titleEn: s2En.title,
        instructionEn: s2En.instruction,
        timerMinutes: Math.max(2, cookTime || 2),
        translations: {
          my: s2My,
          en: s2En,
          th: {
            title: 'ปรุงน้ำยำรสจัดจ้าน',
            instruction: `ผสมน้ำมะนาว น้ำปลา/เกลือ พริก และเครื่องปรุงสไตล์${country.nameEn} ให้ได้รสกลมกล่อม`,
          },
          zh: {
            title: '调制酸辣清爽酱汁',
            instruction: `在碗中混合青柠汁或香醋、鱼露或盐、辣椒和${country.nameEn}风味调料，拌匀成凉拌汁。`,
          },
          km: {
            title: 'លាយទឹកជ្រលក់ញាំជូរហឹរ',
            instruction: `លាយទឹកក្រូចឆ្មារ ទឹកត្រី ឬអំបិល ម្ទេស និងគ្រឿងផ្សំបែប ${country.nameEn} ចូលគ្នាឱ្យមានរសជាតិឆ្ងាញ់។`,
          },
          lo: {
            title: 'ປຸງນ້ຳຍຳລົດແຊບ',
            instruction: `ປະສົມນ້ຳໝາກນາວ, ນ້ຳປາ ຫຼື ເກືອ, ໝາກເຜັດ ແລະ ເຄື່ອງປຸງສະໄຕລ໌ ${country.nameEn} ໃຫ້ເຂົ້າກັນ.`,
          },
          es: {
            title: 'Preparar el aliño cítrico',
            instruction: `Mezcla zumo de lima o vinagre, salsa sabrosa, chile y aromáticos al estilo ${country.nameEn}.`,
          },
        },
      },
      {
        stepNumber: 3,
        ...s3My,
        titleEn: s3En.title,
        instructionEn: s3En.instruction,
        tipEn: s3En.tip,
        timerMinutes: 2,
        translations: {
          my: s3My,
          en: s3En,
          th: {
            title: 'คลุกเคล้าให้เข้ากันอย่างเบามือ',
            instruction: 'นำส่วนผสมทั้งหมดมาคลุกกับน้ำยำเบาๆ เพื่อคงความกรอบสดของผักสมุนไพร',
            tip: 'ควรคลุกน้ำยำก่อนเสิร์ฟทันทีเพื่อให้ผักกรอบอร่อยไม่ช้ำน้ำ',
          },
          zh: {
            title: '轻柔拌匀入味',
            instruction: '将所有食材与酱汁轻柔拌匀，保持香草与蔬菜的爽脆口感。',
            tip: '建议临吃前再淋汁拌匀，避免蔬菜出水变软。',
          },
          km: {
            title: 'ច្របល់ថ្នមៗឱ្យចូលជាតិ',
            instruction: 'លាយគ្រឿងផ្សំទាំងអស់ជាមួយទឹកញាំថ្នមៗ ដើម្បីរក្សាភាពស្រួយរបស់បន្លែ។',
            tip: 'គួរលាយទឹកញាំនៅពេលជិតទទួលទាន ដើម្បីកុំឱ្យបន្លែទន់ជ្រាយ។',
          },
          lo: {
            title: 'ຄົນປະສົມເບົາໆໃຫ້ເຂົ້າກັນ',
            instruction: 'ນຳວັດຖຸດິບທັງໝົດມາຄົນປະສົມກັບນ້ຳຍຳເບົາໆ ເພື່ອໃຫ້ຜັກຍັງກອບສົດ.',
            tip: 'ຄວນຄົນປະສົມກ່ອນເສີບທັນທີ ເພື່ອບໍ່ໃຫ້ຜັກຊ້ຳນ້ຳ.',
          },
          es: {
            title: 'Mezclar con suavidad',
            instruction: 'Combina los ingredientes con el aliño y mezcla suavemente para mantener frescas las hierbas.',
            tip: 'Aliña justo antes de servir para que las hojas crujientes no se ablanden.',
          },
        },
      },
      {
        stepNumber: 4,
        ...s4My,
        titleEn: s4En.title,
        instructionEn: s4En.instruction,
        timerMinutes: 1,
        translations: {
          my: s4My,
          en: s4En,
          th: {
            title: 'จัดจานและโรยเครื่องเคียง',
            instruction: 'ตักใส่จาน โรยสมุนไพรสดด้านบน แล้วเสิร์ฟทานได้ทันที',
          },
          zh: {
            title: '装盘点缀享用',
            instruction: '盛入盘中，撒上新鲜香菜或花生碎即可立即享用。',
          },
          km: {
            title: 'រៀបដាក់ចាន និងទទួលទាន',
            instruction: 'ដួសដាក់ចាន រោយជីស្រស់ពីលើ រួចទទួលទានភ្លាមៗ។',
          },
          lo: {
            title: 'ຈັດໃສ່ຈານ ແລະ ເສີບ',
            instruction: 'ຕັກໃສ່ຈານ ໂຮຍຜັກຫອມສົດດ້ານເທິງ ແລ້ວເສີບທັນທີ.',
          },
          es: {
            title: 'Emplatar y decorar',
            instruction: 'Sirve en un plato amplio, decora con hierbas frescas y disfruta al instante.',
          },
        },
      },
    ];
  }

  // curry
  const s1My = {
    title: 'ဟင်းချက်ပစ္စည်းနှင့် အနှစ်ပြင်ဆင်ခြင်း',
    instruction: `${mainMy} ကို အနေတော် အတုံးတုံး၍ ဆား/နနွင်းနယ်ထားပါ။ ${secMy} တို့ကို အဆင်သင့် ပြင်ထားပါ။`,
  };
  const s1En = {
    title: 'Prep curry base and cuts',
    instruction: `Cut ${mainEn} into even pieces, season lightly, and prepare ${secEn}.`,
  };
  const s2My = {
    title: 'ဟင်းအနှစ် ဆီသတ်မွှေးထုတ်ခြင်း',
    instruction: 'ဒယ်အိုးထဲ ဆီပူလာလျှင် ဟင်းခတ်အနှစ်နှင့် အမွှေးအကြိုင်များကို မီးအေးအေးဖြင့် ဆီမွှေးလာသည်အထိ ဆီသတ်ပါ။',
  };
  const s2En = {
    title: 'Fry curry paste & aromatics',
    instruction: 'Sauté spices, pastes, and aromatics over medium heat until fragrant and oil glistens.',
  };
  const s3My = {
    title: `${country.nameMy}စတိုင် အနှစ်ဝင်အောင် နှပ်ချက်ခြင်း`,
    instruction: `${mainMy} ကို ထည့်၍ အနှစ်နှင့် နှံ့အောင်လုံးပြီး ရေ သို့မဟုတ် အုန်းနို့ထည့်ကာ နူးအိဆီပြန်လာသည်အထိ အဖုံးအုပ်၍ ချက်ပါ။`,
    tip:
      persona === 'homemaker'
        ? 'မီးအေးအေးနဲ့ ဖြည်းဖြည်းချင်း နှပ်ပေးရင် အသားနူးပြီး ဆီပြန်အရသာ ပိုလေးနက်ပါတယ်။'
        : 'အတုံးသေးသေးလှီးထားရင် ဟင်းအနှစ်မြန်မြန်ဝင်ပြီး အချိန်ကုန်သက်သာပါတယ်။',
  };
  const s3En = {
    title: `Simmer ${country.nameEn} curry`,
    instruction: `Stir in ${mainEn} to coat with aromatics, add liquid/coconut milk, and simmer until tender and rich.`,
    tip: 'Keep the simmer gentle so sauces thicken naturally without scorching.',
  };
  const s4My = {
    title: 'ထမင်းပူပူနှင့် တွဲဖက်သုံးဆောင်ခြင်း',
    instruction: 'အပေါ့အငန် မြည်းစမ်းပြီး နံနံပင် သို့မဟုတ် ဟင်းခတ်ရွက်အုပ်၍ ထမင်းဖြူပူပူနှင့် စားသုံးပါ။',
  };
  const s4En = {
    title: 'Finish and serve with rice',
    instruction: 'Taste, adjust seasoning, garnish with herbs, and serve hot with steamed rice.',
  };

  return [
    {
      stepNumber: 1,
      ...s1My,
      titleEn: s1En.title,
      instructionEn: s1En.instruction,
      timerMinutes: prepTime,
      translations: {
        my: s1My,
        en: s1En,
        th: {
          title: 'เตรียมเนื้อสัตว์และเครื่องแกง',
          instruction: `หั่น ${mainEn} เป็นชิ้นขนาดพอดีคำ หมักเกลือเล็กน้อย และเตรียม ${secEn}`,
        },
        zh: {
          title: '切块腌制与备料',
          instruction: `将 ${mainEn} 切成均匀大块稍微腌制，并准备好 ${secEn}。`,
        },
        km: {
          title: 'រៀបចំសាច់ និងគ្រឿងសម្លការី',
          instruction: `កាត់ ${mainEn} ជាដុំល្មម ប្រឡាក់អំបិលបន្តិច និងរៀបចំ ${secEn} ទុកជាស្រេច។`,
        },
        lo: {
          title: 'ຕຽມຊີ້ນ ແລະ ເຄື່ອງແກງ',
          instruction: `ຕັດ ${mainEn} ເປັນຕ່ອນພໍດີຄຳ, ໝັກເກືອເລັກນ້ອຍ ແລະ ຕຽມ ${secEn}.`,
        },
        es: {
          title: 'Preparar la base del curry y los cortes',
          instruction: `Corta ${mainEn} en trozos uniformes, sazona ligeramente y ten listo ${secEn}.`,
        },
      },
    },
    {
      stepNumber: 2,
      ...s2My,
      titleEn: s2En.title,
      instructionEn: s2En.instruction,
      timerMinutes: Math.max(3, Math.round(cookTime * 0.25)),
      translations: {
        my: s2My,
        en: s2En,
        th: {
          title: 'ผัดพริกแกงและเครื่องเทศให้หอม',
          instruction: 'ผัดพริกแกงและเครื่องเทศด้วยไฟกลางค่อนข้างอ่อนจนน้ำมันหอมลอยขึ้น',
        },
        zh: {
          title: '小火炒香咖喱酱与香料',
          instruction: '中火慢炒香料与咖喱酱汁，直至香气四溢且微微泛油光。',
        },
        km: {
          title: 'ឆាគ្រឿងការីឱ្យឈ្ងុយ',
          instruction: 'ឆាគ្រឿងបុក និងគ្រឿងទេសដោយភ្លើងល្មមរហូតដល់ឈ្ងុយ និងឡើងប្រេង។',
        },
        lo: {
          title: 'ຂົ້ວເຄື່ອງແກງ ແລະ ສະໝຸນໄພໃຫ້ຫອມ',
          instruction: 'ຂົ້ວເຄື່ອງແກງ ແລະ ເຄື່ອງຫອມດ້ວຍໄຟອ່ອນຈົນມີກິ່ນຫອມ.',
        },
        es: {
          title: 'Sofreír la pasta de curry y especias',
          instruction: 'Cocina las especias y pastas a fuego medio hasta que brillen y desprendan aroma.',
        },
      },
    },
    {
      stepNumber: 3,
      ...s3My,
      titleEn: s3En.title,
      instructionEn: s3En.instruction,
      tipEn: s3En.tip,
      timerMinutes: Math.max(5, Math.round(cookTime * 0.75)),
      translations: {
        my: s3My,
        en: s3En,
        th: {
          title: `เคี่ยวแกงสไตล์${country.nameEn}ให้เข้าเนื้อ`,
          instruction: `ใส่ ${mainEn} ลงผัดเคล้าพริกแกง เติมน้ำหรือกะทิ แล้วเคี่ยวไฟอ่อนจนสุกนุ่มเข้มข้น`,
          tip: 'เคี่ยวไฟอ่อนสม่ำเสมอเพื่อให้น้ำแกงข้นหอมเป็นธรรมชาติไม่ไหม้ก้นหม้อ',
        },
        zh: {
          title: `慢火炖煮${country.nameEn}风味浓郁咖喱`,
          instruction: `放入 ${mainEn} 翻炒裹匀酱料，加入清水或椰浆盖盖炖至软烂浓香。`,
          tip: '保持温和慢炖，让汤汁自然浓稠而不粘锅焦底。',
        },
        km: {
          title: `រម្ងាស់សម្លការីបែប ${country.nameEn}`,
          instruction: `ដាក់ ${mainEn} ចូលរលីងជាមួយគ្រឿង បន្ថែមទឹក ឬខ្ទិះដូង រួចគ្របគម្របរម្ងាស់ឱ្យឆ្អិនខាប់។`,
          tip: 'រក្សាភ្លើងតិចៗដើម្បីឱ្យទឹកសម្លខាប់ឆ្ងាញ់តាមធម្មជាតិ មិនខ្លោចបាតឆ្នាំង។',
        },
        lo: {
          title: `ອຸ່ນແກງສະໄຕລ໌ ${country.nameEn} ໃຫ້ເຂົ້າເນື້ອ`,
          instruction: `ໃສ່ ${mainEn} ລົງຂົ້ວໃຫ້ເຂົ້າເຄື່ອງ, ຕື່ມນ້ຳ ຫຼື ກະທິ ແລ້ວປິດຝາຕົ້ມຈົນເປື່ອຍນຸ່ມ.`,
          tip: 'ໃຊ້ໄຟອ່ອນໆເພື່ອໃຫ້ນ້ຳແກງຂຸ້ນຫອມເປັນທຳມະຊາດ.',
        },
        es: {
          title: `Cocer a fuego lento el curry de ${country.nameEn}`,
          instruction: `Incorpora ${mainEn} para impregnarlo de aroma, añade agua o leche de coco y cuece hasta quedar tierno y meloso.`,
          tip: 'Mantén un hervor suave para que la salsa espese sin pegarse.',
        },
      },
    },
    {
      stepNumber: 4,
      ...s4My,
      titleEn: s4En.title,
      instructionEn: s4En.instruction,
      timerMinutes: 1,
      translations: {
        my: s4My,
        en: s4En,
        th: {
          title: 'ปรุงรสและเสิร์ฟคู่ข้าวสวยร้อนๆ',
          instruction: 'ชิมรสตามชอบ โรยใบสมุนไพรสด แล้วตักเสิร์ฟคู่ข้าวสวยร้อนๆ',
        },
        zh: {
          title: '收汁调味配米饭享用',
          instruction: '试味调整咸淡，撒上香菜点缀，配一碗热腾腾的米饭享用。',
        },
        km: {
          title: 'រៀបចំទទួលទានជាមួយបាយសក្តៅៗ',
          instruction: 'ភ្លក់រសជាតិឱ្យល្មម រោយជីវ៉ាន់ស៊ុយពីលើ រួចទទួលទានជាមួយបាយសក្តៅៗ។',
        },
        lo: {
          title: 'ປຸງລົດ ແລະ ເສີບພ້ອມເຂົ້າຮ້ອນໆ',
          instruction: 'ຊີມລົດຊາດໃຫ້ພໍດີ ໂຮຍຜັກຫອມປ້ອມແລ້ວຕັກກິນກັບເຂົ້າຈ້າວຮ້ອນໆ.',
        },
        es: {
          title: 'Terminar y servir con arroz',
          instruction: 'Prueba, ajusta el punto de sal, decora con cilantro fresco y sirve con arroz blanco caliente.',
        },
      },
    },
  ];
}

export function getGuidedDishes(
  countryId: GuidedCountryId,
  styleId: GuidedStyleId,
  personaId: GuidedPersonaId
): Recipe[] {
  const countryMeta = GUIDED_COUNTRIES.find((c) => c.id === countryId) || GUIDED_COUNTRIES[0];
  const styleMeta = GUIDED_STYLES.find((s) => s.id === styleId) || GUIDED_STYLES[0];
  const countryMap = DISH_LIBRARY[countryId] || MYANMAR_DISHES;
  const seeds = countryMap[styleId]?.[personaId] || [];

  const servings = personaId === 'student' ? 1 : 4;
  const difficulty = personaId === 'student' ? 'လွယ်ကူ' : 'အလယ်အလတ်';
  const difficultyEn = personaId === 'student' ? 'Easy' : 'Medium';

  return seeds.slice(0, 10).map((seed) => {
    const rawRecipe: Recipe = {
      id: seed.id,
      country: countryMeta.id,
      countryName: countryMeta.nameMy,
      countryNameEn: countryMeta.nameEn,
      countryFlag: countryMeta.flag,
      titleMy: seed.titleMy,
      titleEn: seed.titleEn,
      titleNative: seed.titleNative,
      tagline: seed.taglineMy,
      taglineEn: seed.taglineEn,
      category: styleMeta.categoryMy,
      categoryEn: styleMeta.categoryEn,
      difficulty,
      difficultyEn,
      prepTimeMinutes: seed.prepMin,
      cookTimeMinutes: seed.cookMin,
      servings,
      estimatedCalories: `${seed.calories} kcal`,
      isLowCalorie: seed.calories <= 350,
      pantryMatchScore: personaId === 'student' ? 96 : 92,
      mainIngredientsUsed: seed.ingredientsMy,
      missingOrOptionalIngredients: [],
      ingredients: buildIngredientsForSeed(seed, styleId, personaId),
      steps: buildStepsForSeed(seed, countryMeta, styleId, personaId),
      chefTips:
        personaId === 'student'
          ? `${countryMeta.nameMy}စတိုင် ${styleMeta.labelMy} — ပါဝင်ပစ္စည်းနည်းနည်းနဲ့ ${seed.prepMin + seed.cookMin} မိနစ်ဝန်းကျင်အတွင်း အမြန်ချက်စားနိုင်ပါတယ်။`
          : `${countryMeta.nameMy}အိမ်ချက် ${styleMeta.labelMy} — မိသားစု ထမင်းဝိုင်းအတွက် အနှစ်အရသာပြည့်စုံအောင် ဖြည်းဖြည်းချင်း စိတ်ရှည်ရှည် ချက်ပေးပါ။`,
      chefTipsEn:
        personaId === 'student'
          ? `Student-friendly ${countryMeta.nameEn} ${styleMeta.labelEn.toLowerCase()} ready in around ${seed.prepMin + seed.cookMin} minutes.`
          : `Homemaker ${countryMeta.nameEn} classic crafted for a warm family dining table.`,
      flavorProfile:
        styleId === 'salad'
          ? 'လန်းဆန်းချဉ်ငံစပ်'
          : styleId === 'soup'
          ? 'ပူပူနွေးနွေး ချိုစိမ့်မွှေးကြိုင်'
          : styleId === 'curry'
          ? 'အနှစ်စိမ့်ပြီး ထမင်းမြိန်'
          : 'မွှေးကြိုင်ကြွပ်ရွ',
      flavorProfileEn:
        styleId === 'salad'
          ? 'Bright, tangy & refreshing'
          : styleId === 'soup'
          ? 'Warming, savory & aromatic'
          : styleId === 'curry'
          ? 'Rich, savory & comforting'
          : 'Fragrant & crisp',
    };

    return enrichRecipeWithCalories(rawRecipe);
  });
}

export function findMatchingGuidedDishes(params: {
  ingredients: string[];
  countryId?: string | null;
  styleId?: GuidedStyleId | null;
  personaId?: GuidedPersonaId | null;
  lowCalorieOnly?: boolean;
  flavorMood?: string | null;
  limit?: number;
}): Recipe[] {
  const {
    ingredients,
    countryId = 'all',
    styleId = null,
    personaId = null,
    lowCalorieOnly = false,
    flavorMood = null,
    limit = 4,
  } = params;

  const normalizedQuery = ingredients
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (normalizedQuery.length === 0) {
    return [];
  }

  const targetCountries =
    countryId && countryId !== 'all'
      ? GUIDED_COUNTRIES.filter((c) => c.id === countryId)
      : GUIDED_COUNTRIES;
  const targetStyles = styleId
    ? GUIDED_STYLES.filter((s) => s.id === styleId)
    : GUIDED_STYLES;
  const targetPersonas: GuidedPersonaId[] = personaId
    ? [personaId]
    : ['student', 'homemaker'];

  const scored: { score: number; matchedCount: number; dish: Recipe }[] = [];

  for (const countryMeta of targetCountries) {
    const countryMap = DISH_LIBRARY[countryMeta.id];
    if (!countryMap) continue;
    for (const styleMeta of targetStyles) {
      for (const pId of targetPersonas) {
        const seeds = countryMap[styleMeta.id]?.[pId] || [];
        for (const seed of seeds) {
          if (lowCalorieOnly && seed.calories > 350) continue;

          const haystack = [
            seed.titleMy,
            seed.titleEn,
            ...seed.ingredientsMy,
            ...seed.ingredientsEn,
          ]
            .join(' ')
            .toLowerCase();

          let matchedCount = 0;
          for (const q of normalizedQuery) {
            if (haystack.includes(q)) {
              matchedCount += 1;
            }
          }

          if (matchedCount === 0) continue;

          const matchRatio = matchedCount / normalizedQuery.length;
          const totalRatio = matchedCount / Math.max(seed.ingredientsMy.length, 3);
          let moodBoost = 0;
          if (flavorMood === 'quick' && seed.prepMin + seed.cookMin <= 18) moodBoost += 4;
          if (flavorMood === 'spicy' && /chili|ငရုတ်|spicy|tom yum|larb|basil|စပ်|မာလာ/.test(haystack)) moodBoost += 4;
          if (flavorMood === 'comfort' && (styleMeta.id === 'soup' || styleMeta.id === 'curry')) moodBoost += 3.5;
          if (flavorMood === 'crispy' && styleMeta.id === 'fry') moodBoost += 3.5;
          if (flavorMood === 'fresh' && (styleMeta.id === 'salad' || seed.calories <= 350)) moodBoost += 4;

          const score = matchedCount * 10 + matchRatio * 4 + totalRatio * 2 + moodBoost;

          const servings = pId === 'student' ? 1 : 4;
          const rawRecipe: Recipe = {
            id: seed.id,
            country: countryMeta.id,
            countryName: countryMeta.nameMy,
            countryNameEn: countryMeta.nameEn,
            countryFlag: countryMeta.flag,
            titleMy: seed.titleMy,
            titleEn: seed.titleEn,
            titleNative: seed.titleNative,
            tagline: seed.taglineMy,
            taglineEn: seed.taglineEn,
            category: styleMeta.categoryMy,
            categoryEn: styleMeta.categoryEn,
            difficulty: pId === 'student' ? 'လွယ်ကူ' : 'အလယ်အလတ်',
            difficultyEn: pId === 'student' ? 'Easy' : 'Medium',
            prepTimeMinutes: seed.prepMin,
            cookTimeMinutes: seed.cookMin,
            servings,
            estimatedCalories: `${seed.calories} kcal`,
            isLowCalorie: seed.calories <= 350,
            pantryMatchScore: Math.min(99, Math.max(68, Math.round(62 + matchRatio * 36))),
            mainIngredientsUsed: seed.ingredientsMy,
            missingOrOptionalIngredients: [],
            ingredients: buildIngredientsForSeed(seed, styleMeta.id, pId),
            steps: buildStepsForSeed(seed, countryMeta, styleMeta.id, pId),
            chefTips:
              pId === 'student'
                ? `${countryMeta.nameMy}စတိုင် ${styleMeta.labelMy} — ပါဝင်ပစ္စည်းနည်းနည်းနဲ့ ${seed.prepMin + seed.cookMin} မိနစ်ဝန်းကျင်အတွင်း အမြန်ချက်စားနိုင်ပါတယ်။`
                : `${countryMeta.nameMy}အိမ်ချက် ${styleMeta.labelMy} — မိသားစု ထမင်းဝိုင်းအတွက် အနှစ်အရသာပြည့်စုံအောင် ဖြည်းဖြည်းချင်း ချက်ပေးပါ။`,
            chefTipsEn:
              pId === 'student'
                ? `Student-friendly ${countryMeta.nameEn} ${styleMeta.labelEn.toLowerCase()} ready in around ${seed.prepMin + seed.cookMin} minutes.`
                : `Homemaker ${countryMeta.nameEn} classic crafted for a warm family dining table.`,
          };

          scored.push({
            score,
            matchedCount,
            dish: enrichRecipeWithCalories(rawRecipe),
          });
        }
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const seenTitles = new Set<string>();
  const results: Recipe[] = [];
  for (const item of scored) {
    const key = item.dish.titleEn.toLowerCase();
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    results.push(item.dish);
    if (results.length >= limit) break;
  }

  return results;
}

