import {
  LocalizedStepContent,
  Recipe,
  RecipeIngredient,
  RecipeStep,
  SupportedLanguage,
} from '../types';

const SECTION_STRINGS = {
  aiAtelierKicker: {
    my: 'AI Kitchen Atelier',
    en: 'AI Kitchen Atelier',
    th: 'AI Kitchen Atelier',
    zh: 'AI 创意厨房',
    km: 'AI Kitchen Atelier',
    lo: 'AI Kitchen Atelier',
    es: 'Taller Culinario AI',
  },
  recommendedTitle: {
    my: 'သင့်မီးဖိုချောင်အတွက် ဖန်တီးပေးထားသော ဟင်းလျာများ',
    en: 'Crafted Dishes for Your Kitchen',
    th: 'เมนูที่เชฟรังสรรค์จากวัตถุดิบในครัวของคุณ',
    zh: '为您厨房食材专属定制的精选菜单',
    km: 'មុខម្ហូបដែលរៀបចំសម្រាប់ផ្ទះបាយរបស់អ្នក',
    lo: 'ເມນູທີ່ປຸງແຕ່ງສຳລັບເຮືອນຄົວຂອງທ່ານ',
    es: 'Platos diseñados para tu cocina',
  },
  dishesLabel: {
    my: 'မျိုး',
    en: 'dishes',
    th: 'เมนู',
    zh: '道菜品',
    km: 'មុខម្ហូប',
    lo: 'ເມນູ',
    es: 'platos',
  },
  identifiedIngredients: {
    my: 'တွေ့ရှိသော ပစ္စည်းများ',
    en: 'Identified Ingredients',
    th: 'วัตถุดิบที่ตรวจพบ',
    zh: '识别食材',
    km: 'គ្រឿងផ្សំដែលរកឃើញ',
    lo: 'ວັດຖຸດິບທີ່ກວດພົບ',
    es: 'Ingredientes detectados',
  },
  remixTwist: {
    my: 'ဟင်းပုံစံအသစ် ထပ်ဖန်တီးမယ်',
    en: 'Remix Another Twist',
    th: 'สร้างเมนูใหม่อีกครั้ง',
    zh: '换一批新风味食谱',
    km: 'បង្កើតរសជាតិថ្មីមួយទៀត',
    lo: 'ສ້າງເມນູໃໝ່ອີກຄັ້ງ',
    es: 'Probar otra combinación',
  },
  allDishes: {
    my: 'ဟင်းလျာအားလုံး',
    en: 'All Dishes',
    th: 'ทุกเมนู',
    zh: '全部菜品',
    km: 'មុខម្ហូបទាំងអស់',
    lo: 'ທຸກເມນູ',
    es: 'Todos los platos',
  },
  lowCalorieOnly: {
    my: 'ကယ်လိုရီနည်း သီးသန့်',
    en: 'Low-Calorie Only',
    th: 'แคลอรีต่ำเท่านั้น',
    zh: '仅低卡健康菜',
    km: 'កាឡូរីទាបប៉ុណ្ណោះ',
    lo: 'ແຄລໍຣີ່ຕ່ຳເທົ່ານັ້ນ',
    es: 'Solo bajas en calorías',
  },
  matchLabel: {
    my: 'ကိုက်ညီ',
    en: 'Match',
    th: 'เข้ากัน',
    zh: '匹配度',
    km: 'ត្រូវគ្នា',
    lo: 'ເຂົ້າກັນ',
    es: 'Afinidad',
  },
  perServing: {
    my: '၁ ဦးစာ',
    en: 'Per serving',
    th: 'ต่อ 1 ที่',
    zh: '每份热量',
    km: 'ក្នុង ១ ចំណែក',
    lo: 'ຕໍ່ 1 ທີ່',
    es: 'Por ración',
  },
  proteinLabel: {
    my: 'ပရိုတင်း',
    en: 'Protein',
    th: 'โปรตีน',
    zh: '蛋白质',
    km: 'ប្រូតេអ៊ីន',
    lo: 'ໂປຣຕີນ',
    es: 'Proteína',
  },
  carbsLabel: {
    my: 'ကာဗိုဟိုက်ဒရိတ်',
    en: 'Carbs',
    th: 'คาร์บ',
    zh: '碳水',
    km: 'កាបូអ៊ីដ្រាត',
    lo: 'ຄາໂບໄຮເດຣດ',
    es: 'Carbohidratos',
  },
  tapPrepChecklist: {
    my: 'ပြင်ဆင်ပြီးပါက နှိပ်၍ အမှန်ခြစ်ပါ',
    en: 'Tap items to check off prep',
    th: 'แตะเพื่อเช็กวัตถุดิบที่เตรียมแล้ว',
    zh: '点击勾选已备好食材',
    km: 'ចុចដើម្បីគូសចំណាំគ្រឿងផ្សំ',
    lo: 'ແຕະເພື່ອໝາຍວັດຖຸດິບທີ່ຕຽມແລ້ວ',
    es: 'Toca para marcar los preparados',
  },
  tapStepsDone: {
    my: 'ချက်ပြီးသည့် အဆင့်ကို နှိပ်မှတ်နိုင်သည်',
    en: 'Tap a step as you finish it',
    th: 'แตะขั้นตอนที่ทำเสร็จแล้ว',
    zh: '点击步骤可标记已完成',
    km: 'ចុចជំហានពេលអ្នកធ្វើរួច',
    lo: 'ແຕະຂັ້ນຕອນເມື່ອເຮັດແລ້ວ',
    es: 'Toca un paso al completarlo',
  },
  completedLabel: {
    my: 'ပြီးစီး',
    en: 'done',
    th: 'เสร็จแล้ว',
    zh: '已完成',
    km: 'រួចរាល់',
    lo: 'ແລ້ວ',
    es: 'listos',
  },
  chefNoteLabel: {
    my: 'စားဖိုမှူး အကြံပေးချက်',
    en: 'Chef Note',
    th: 'เคล็ดลับเชฟ',
    zh: '大厨贴士',
    km: 'កំណត់សម្គាល់ចុងភៅ',
    lo: 'ຄຳແນະນຳພໍ່ຄົວ',
    es: 'Nota del chef',
  },
  cookingModeBadge: {
    my: 'ချက်ပြုတ်မုဒ်',
    en: 'Cooking Mode',
    th: 'โหมดทำอาหาร',
    zh: '烹饪指引模式',
    km: 'របៀបចម្អិន',
    lo: 'ໂໝດປຸງແຕ່ງ',
    es: 'Modo Cocina',
  },
  kitchenTimer: {
    my: 'ချက်ပြုတ်ချိန် ချိန်စက်',
    en: 'Kitchen Timer',
    th: 'นาฬิกาจับเวลาในครัว',
    zh: '厨房计时器',
    km: 'ម៉ោងកំណត់ផ្ទះបាយ',
    lo: 'ໂມງຈັບເວລາຄົວ',
    es: 'Temporizador de cocina',
  },
  timeIsUpNext: {
    my: 'အချိန်ပြည့်ပါပြီ! နောက်တစ်ဆင့်သို့ ဆက်သွားနိုင်ပါသည်',
    en: 'Time is up! Ready for the next step',
    th: 'หมดเวลาแล้ว! พร้อมไปขั้นตอนถัดไป',
    zh: '时间到！可以进入下一步了',
    km: 'អស់ម៉ោងហើយ! រួចរាល់សម្រាប់ជំហានបន្ទាប់',
    lo: 'ໝົດເວລາແລ້ວ! ພ້ອມສຳລັບຂັ້ນຕອນຕໍ່ໄປ',
    es: '¡Tiempo cumplido! Listo para el siguiente paso',
  },
  congrats: {
    my: 'ဂုဏ်ယူပါသည်',
    en: 'Congratulations',
    th: 'ยินดีด้วย',
    zh: '大功告成',
    km: 'សូមអបអរសាទរ',
    lo: 'ຂໍສະແດງຄວາມຍິນດີ',
    es: '¡Enhorabuena!',
  },
  cookingCompleted: {
    my: 'ဟင်းချက်ပြီးစီးပါပြီ!',
    en: 'Cooking Completed!',
    th: 'ทำอาหารเสร็จเรียบร้อยแล้ว!',
    zh: '美味烹饪完成！',
    km: 'ការចម្អិនបានបញ្ចប់ហើយ!',
    lo: 'ການປຸງແຕ່ງສຳເລັດແລ້ວ!',
    es: '¡Plato terminado!',
  },
  reviewFromStart: {
    my: 'အစမှ ပြန်လည်ကြည့်မည်',
    en: 'Review from Start',
    th: 'ดูตั้งแต่เริ่มต้นใหม่',
    zh: '从头回顾步骤',
    km: 'ពិនិត្យឡើងវិញពីដំបូង',
    lo: 'ກວດເບິ່ງໃໝ່ແຕ່ຕົ້ນ',
    es: 'Repasar desde el inicio',
  },
  exitToRecipes: {
    my: 'ချက်ပြုတ်မုဒ်မှ ထွက်မည်',
    en: 'Exit Cooking Mode',
    th: 'ออกจากโหมดทำอาหาร',
    zh: '退出烹饪模式',
    km: 'ចាកចេញពីរបៀបចម្អិន',
    lo: 'ອອກຈາກໂໝດປຸງແຕ່ງ',
    es: 'Salir del Modo Cocina',
  },
  saveBtn: {
    my: 'သိမ်းမည်',
    en: 'Save',
    th: 'บันทึก',
    zh: '收藏',
    km: 'រក្សាទុក',
    lo: 'ບັນທຶກ',
    es: 'Guardar',
  },
  savedBtn: {
    my: 'သိမ်းပြီး',
    en: 'Saved',
    th: 'บันทึกแล้ว',
    zh: '已收藏',
    km: 'បានរក្សាទុក',
    lo: 'ບັນທຶກແລ້ວ',
    es: 'Guardada',
  },
  servingRecommendation: {
    my: 'စားသုံးရန် အကြံပြုချက်',
    en: 'Serving Recommendation',
    th: 'คำแนะนำในการเสิร์ฟ',
    zh: '装盘与享用建议',
    km: 'ការណែនាំសម្រាប់ការរៀបចំ',
    lo: 'ຄຳແນະນຳການເສີບ',
    es: 'Sugerencia para servir',
  },
  optionalAdditions: {
    my: 'ထပ်ဆောင်းထည့်နိုင်သော ပစ္စည်းများ',
    en: 'Optional additions',
    th: 'วัตถุดิบเสริมเพิ่มเติม',
    zh: '可选搭配食材',
    km: 'គ្រឿងផ្សំបន្ថែមជាជម្រើស',
    lo: 'ວັດຖຸດິບເພີ່ມເຕີມ',
    es: 'Ingredientes opcionales',
  },
  translatingSteps: {
    my: 'ရွေးထားသော ဘာသာစကားသို့ ချက်နည်းအဆင့်များ ပြောင်းလဲနေပါသည်...',
    en: 'Adapting step-by-step instructions to your selected language...',
    th: 'กำลังปรับขั้นตอนการทำอาหารเป็นภาษาไทย...',
    zh: '正在将分步食谱切换为中文...',
    km: 'កំពុងប្តូរជំហានចម្អិនជាភាសាខ្មែរ...',
    lo: 'ກຳລັງປ່ຽນຂັ້ນຕອນເປັນພາສາລາວ...',
    es: 'Adaptando los pasos al español...',
  },
} as const;

export function getLocaleLabel(key: keyof typeof SECTION_STRINGS, lang: SupportedLanguage): string {
  const entry = SECTION_STRINGS[key];
  return entry[lang] || entry.en;
}

export function getSpeechLanguageBcp47(lang: SupportedLanguage): string {
  switch (lang) {
    case 'my':
      return 'my-MM';
    case 'th':
      return 'th-TH';
    case 'zh':
      return 'zh-CN';
    case 'km':
      return 'km-KH';
    case 'lo':
      return 'lo-LA';
    case 'es':
      return 'es-ES';
    case 'en':
    default:
      return 'en-US';
  }
}

export function getLocalizedRecipeTitle(recipe: Recipe, lang: SupportedLanguage): string {
  const custom = recipe.localizedMeta?.[lang]?.title;
  if (custom) return custom;
  if (lang === 'my') return recipe.titleMy || recipe.titleEn || recipe.titleNative || '';
  if (lang === 'en') return recipe.titleEn || recipe.titleNative || recipe.titleMy || '';
  if (recipe.generatedLanguage === lang && recipe.titleNative) {
    return recipe.titleNative;
  }
  return recipe.titleEn || recipe.titleNative || recipe.titleMy || '';
}

export function getLocalizedRecipeSubtitle(recipe: Recipe, lang: SupportedLanguage): string {
  const mainTitle = getLocalizedRecipeTitle(recipe, lang).trim();
  const rawEn = (recipe.titleEn || '').trim();
  const rawMy = (recipe.titleMy || '').trim();
  const rawNative = (recipe.titleNative || '').trim();

  const parts: string[] = [];
  if (lang === 'my') {
    if (rawEn && rawEn !== mainTitle) parts.push(rawEn);
    if (rawNative && rawNative !== mainTitle && rawNative !== rawEn) parts.push(rawNative);
  } else if (lang === 'en') {
    if (rawMy && rawMy !== mainTitle) parts.push(rawMy);
    if (rawNative && rawNative !== mainTitle && rawNative !== rawMy) parts.push(rawNative);
  } else {
    if (rawEn && rawEn !== mainTitle) parts.push(rawEn);
    if (rawNative && rawNative !== mainTitle && rawNative !== rawEn) parts.push(rawNative);
  }
  return parts.join(' · ');
}

export function getLocalizedRecipeTagline(recipe: Recipe, lang: SupportedLanguage): string {
  const custom = recipe.localizedMeta?.[lang]?.tagline;
  if (custom) return custom;
  if (lang === 'my') return recipe.tagline || recipe.taglineEn || '';
  if (recipe.generatedLanguage === lang && recipe.tagline) return recipe.tagline;
  return recipe.taglineEn || recipe.tagline || '';
}

export function getLocalizedRecipeCategory(recipe: Recipe, lang: SupportedLanguage): string {
  const custom = recipe.localizedMeta?.[lang]?.category;
  if (custom) return custom;
  if (lang === 'my') return recipe.category || recipe.categoryEn || '';
  if (recipe.generatedLanguage === lang && recipe.category) return recipe.category;
  return recipe.categoryEn || recipe.category || '';
}

export function getLocalizedRecipeDifficulty(recipe: Recipe, lang: SupportedLanguage): string {
  const custom = recipe.localizedMeta?.[lang]?.difficulty;
  if (custom) return custom;
  if (lang === 'my') return recipe.difficulty || recipe.difficultyEn || '';
  if (recipe.generatedLanguage === lang && recipe.difficulty) return recipe.difficulty;
  return recipe.difficultyEn || recipe.difficulty || '';
}

export function getLocalizedRecipeChefTips(recipe: Recipe, lang: SupportedLanguage): string {
  const custom = recipe.localizedMeta?.[lang]?.chefTips;
  if (custom) return custom;
  if (lang === 'my') return recipe.chefTips || recipe.chefTipsEn || '';
  if (recipe.generatedLanguage === lang && recipe.chefTips) return recipe.chefTips;
  return recipe.chefTipsEn || recipe.chefTips || '';
}

export function getLocalizedRecipeNutritionHighlights(recipe: Recipe, lang: SupportedLanguage): string {
  const custom = recipe.localizedMeta?.[lang]?.nutritionHighlights;
  if (custom) return custom;
  if (lang === 'my') return recipe.nutritionHighlights || recipe.nutritionHighlightsEn || '';
  if (recipe.generatedLanguage === lang && recipe.nutritionHighlights) return recipe.nutritionHighlights;
  return recipe.nutritionHighlightsEn || recipe.nutritionHighlights || '';
}

export function getLocalizedIngredientName(ing: RecipeIngredient, lang: SupportedLanguage): string {
  if (lang === 'my') return ing.itemMy || ing.itemEn || '';
  return ing.itemEn || ing.itemMy || '';
}

export function getLocalizedIngredientAmount(ing: RecipeIngredient, lang: SupportedLanguage): string {
  if (lang === 'my') return ing.amount || ing.amountEn || '';
  return ing.amountEn || ing.amount || '';
}

export function getLocalizedStep(
  step: RecipeStep,
  lang: SupportedLanguage,
  recipe?: Recipe
): LocalizedStepContent {
  const directTranslation = step.translations?.[lang];
  if (directTranslation && (directTranslation.title || directTranslation.instruction)) {
    return {
      title: directTranslation.title || step.titleEn || step.title,
      instruction: directTranslation.instruction || step.instructionEn || step.instruction,
      tip: directTranslation.tip ?? (lang === 'my' ? step.tip : step.tipEn || step.tip),
    };
  }

  if (recipe?.generatedLanguage === lang) {
    return {
      title: step.title,
      instruction: step.instruction,
      tip: step.tip,
    };
  }

  if (lang === 'my') {
    return {
      title: step.title,
      instruction: step.instruction,
      tip: step.tip,
    };
  }

  // Fallback cleanly to English equivalents rather than Burmese when another non-my language is picked
  return {
    title: step.titleEn || step.title,
    instruction: step.instructionEn || step.instruction,
    tip: step.tipEn || step.tip,
  };
}
