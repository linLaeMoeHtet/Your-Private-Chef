import { FoodConflictWarning, SupportedLanguage } from '../types';

interface ConflictRule {
  id: string;
  severity: 'high' | 'medium' | 'low';
  keywordsA: string[];
  keywordsB?: string[]; // If absent, checks single item condition
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
}

export const FOOD_CONFLICT_RULES: ConflictRule[] = [
  {
    id: 'mushroom-bamboo',
    severity: 'high',
    keywordsA: ['မှို', 'အပ်မှို', 'ကောက်ရိုးမှို', 'mushroom', 'เห็ด', '蘑菇', 'ផ្សិត', 'ເຫັດ', 'seta', 'champiñon'],
    keywordsB: ['မျှစ်', 'မျှစ်ချဉ်', 'bamboo', 'bambooshoot', 'หน่อไม้', '竹笋', '笋', 'ទំពាំង', 'ຫນໍ່ໄມ້', 'bambu'],
    title: {
      my: 'မှို နှင့် မျှစ် အတူမချက်သင့်ပါ (အစာအဆိပ်သင့်မှု သတိပေးချက်)',
      en: 'Mushrooms & Bamboo Shoots (Traditional Toxicity Warning)',
      th: 'เห็ดกับหน่อไม้ (คำเตือนอาหารเป็นพิษตามตำราโบราณ)',
      zh: '蘑菇与竹笋不宜同食（传统食物相克与中毒警示）',
      km: 'ផ្សិតនិងទំពាំងមិនគួរចម្អិនជាមួយគ្នាទេ (ការព្រមានអំពីការពុល)',
      lo: 'ເຫັດແລະຫນໍ່ໄມ້ບໍ່ຄວນແຕ່ງຮ່ວមກັນ (ຄຳເຕືອນອາຫານເປັນພິດ)',
      es: 'Setas y Brotes de Bambú (Advertencia tradicional de toxicidad e indigestión)',
    },
    description: {
      my: 'မှို နှင့် မျှစ် အတူတွဲချက်လျှင် အစာမကြေခြင်း၊ ရင်ပြည့်ရင်ကယ်ဖြစ်ခြင်း၊ မူးဝေခြင်းနှင့် အစာအဆိပ်သင့်ခြင်းများ ဖြစ်ပေါ်စေတတ်သဖြင့် ရှေးရိုးရာအရ အတူမချက်ရန် တားမြစ်ထားပါသည်။',
      en: 'Combining mushrooms and bamboo shoots is contraindicated in traditional culinary medicine; it can trigger severe stomach distress, nausea, and toxin buildup.',
      th: 'การปรุงเห็ดร่วมกับหน่อไม้ตามตำรับอาหารโบราณอาจทำให้เกิดอาการอาหารไม่ย่อย คลื่นไส้ แน่นท้อง หรืออาหารเป็นพิษได้',
      zh: '蘑菇与竹笋在传统饮食理论中被认为相克，同煮易发生生物碱相互作用，引发消化道痉挛或严重肠胃中毒。',
      km: 'ការចម្អិនផ្សិតជាមួយទំពាំងអាចបណ្តាលឱ្យពិបាករំលាយអាហារ ក្អួតចង្អោរ និងពុលអាហារយ៉ាងធ្ងន់ធ្ងរ។',
      lo: 'ການປຸງແຕ່ງເຫັດຮ່ວມກັບຫນໍ່ໄມ້ອາດເຮັດໃຫ້ອາຫານບໍ່ຍ່ອຍ, ປວດຮາກ ແລະອາຫານເປັນພິດຕາມຕຳລາບູຮານ.',
      es: 'La combinación de setas con brotes de bambú está desaconsejada en la cocina tradicional ya que puede provocar indigestión severa, náuseas e intoxicación estomacal.',
    },
  },
  {
    id: 'egg-honey',
    severity: 'high',
    keywordsA: ['ကြက်ဥ', 'ဘဲဥ', 'egg', 'eggs', 'ไข่', '鸡蛋', '蛋', 'ពងមាន់', 'ពងទា', 'ໄຂ່', 'huevo'],
    keywordsB: ['ပျားရည်', 'honey', 'น้ำผึ้ง', '蜂蜜', 'ទឹកឃ្មុំ', 'ນໍ້າເຜິ້ງ', 'miel'],
    title: {
      my: 'ကြက်ဥ နှင့် ပျားရည် အတူမရောစပ်သင့်ပါ',
      en: 'Eggs & Honey Incompatibility Alert',
      th: 'ไข่กับน้ำผึ้ง ไม่ควรรับประทานร่วมกัน',
      zh: '鸡蛋与蜂蜜禁忌搭配',
      km: 'ពងមាន់និងទឹកឃ្មុំមិនត្រូវគ្នានោះទេ',
      lo: 'ໄຂ່ແລະນໍ້າເຜິ້ງ ບໍ່ຄວນກິນຮ່ວមກັນ',
      es: 'Incompatibilidad de Huevo y Miel',
    },
    description: {
      my: 'ကြက်ဥနှင့် ပျားရည် တွဲဖက်ပါက ပရိုတင်းဓာတ်နှင့် အင်ဇိုင်းများ ဓာတ်ပြုမှုကြောင့် အစာမကြေ ရင်ပြည့်ခြင်းနှင့် ပြင်းထန်သော ဝမ်းဗိုက်မအီမသာဖြစ်ခြင်းကို ဖြစ်စေနိုင်ပါသည်။',
      en: 'Eggs mixed with honey can trigger intense indigestion, bloating, and unfavorable biochemical enzyme clashes.',
      th: 'ไข่กับน้ำผึ้งทำปฏิกิริยากับโปรตีนและเอนไซม์ อาจทำให้แน่นจุกเสียด ท้องอืดอย่างรุนแรง',
      zh: '鸡蛋中的蛋白质遇蜂蜜中的有机酸与活性酶易凝固变形，导致严重的腹胀、消化不良甚至肠胃痉挛。',
      km: 'ពងមាន់និងទឹកឃ្មុំអាចធ្វើឱ្យមានប្រតិកម្មអង់ស៊ីម បណ្តាលឱ្យហើមពោះ ពិបាករំលាយ និងឈឺពោះ។',
      lo: 'ໄຂ່ປະສົມກັບນໍ້າເຜິ້ງອາດເຮັດໃຫ້ເກີດອາການແຫນ້ນທ້ອງ, ຍ່ອຍຍາກ ແລະເຈັບທ້ອງຮຸນແຮງ.',
      es: 'Mezclar huevo con miel altera la digestión de las proteínas provocando hinchazón gástrica severa y malestar estomacal.',
    },
  },
  {
    id: 'milk-citrus',
    severity: 'high',
    keywordsA: ['နို့', 'နွားနို့', 'နို့ဆီ', 'milk', 'นม', '牛奶', '奶', 'ទឹកដោះគោ', 'ນົມ', 'leche'],
    keywordsB: [
      'ချဉ်ပေါင်',
      'သံပရာသီး',
      'ရှောက်သီး',
      'lemon',
      'lime',
      'citrus',
      'roselle',
      'มะนาว',
      '柠檬',
      '酸叶',
      'ក្រូចឆ្មា',
      'ຫມາກນາວ',
      'limon',
    ],
    title: {
      my: 'နို့ နှင့် အချဉ်ဓာတ်များသော အသီးအရွက်များ မရောသင့်ပါ',
      en: 'Milk & High-Acid / Citrus Incompatibility',
      th: 'นมกับผลไม้รสเปรี้ยว/มะนาว (กรดทำให้นมตกตะกอน)',
      zh: '牛奶与高酸柑橘/酸叶食材相克',
      km: 'ទឹកដោះគោនិងផ្លែឈើជូរ/ក្រូចឆ្មា (ប្រឈមនឹងការរាក)',
      lo: 'ນົມແລະຫມາກນາວ/ຂອງສົ້ມ (ນົມຕົກຕະກອນ)',
      es: 'Incompatibilidad de Leche y Cítricos / Ácidos',
    },
    description: {
      my: 'နို့နှင့် သံပရာသီး/ရှောက်သီး/ချဉ်ပေါင် ရောစပ်ပါက နို့ရည်ခဲသွားပြီး အစာအိမ်ရောင်ရမ်းခြင်း၊ ရင်ပူခြင်းနှင့် ဝမ်းလျှောခြင်း ဖြစ်စေတတ်ပါသည်။',
      en: 'Acids in citrus or roselle rapidly curdle dairy proteins into tough clumps, causing acute stomach cramps and acid reflux.',
      th: 'กรดในมะนาวหรือผักรสเปรี้ยวทำให้นมจับตัวเป็นก้อนย่อยยาก อาจทำให้ปวดมวนท้องและท้องเสียรุนแรง',
      zh: '柠檬、酸叶等富含有机酸的食材会使牛奶蛋白质迅速变性沉淀结块，引起腹痛、腹泻及反酸。',
      km: 'ជាតិអាស៊ីតក្នុងក្រូចឆ្មាធ្វើឱ្យទឹកដោះគោកកជាដុំ បណ្តាលឱ្យឈឺពោះ ចុកទ្រូង និងរាករូស។',
      lo: 'ອາຊິດໃນຫມາກນາວເຮັດໃຫ້ນົມແຂງໂຕ ເປັນກ້ອນຍ່ອຍຍາກ ອາດເຮັດໃຫ້ປວດທ້ອງ ແລະຖອກທ້ອງ.',
      es: 'Los ácidos de los cítricos cortan las proteínas de la leche inmediatamente, causando cólicos y acidez gástrica.',
    },
  },
  {
    id: 'durian-alcohol',
    severity: 'high',
    keywordsA: ['ဒူးရင်းသီး', 'durian', 'ทุเรียน', '榴莲', 'ធូរេន', 'ທຸລຽນ', 'durian'],
    keywordsB: ['အရက်', 'ဘီယာ', 'alcohol', 'beer', 'wine', 'เหล้า', 'เบียร์', '酒', '啤酒', 'ស្រា', 'ເຫຼົ້າ', 'cerveza', 'vino'],
    title: {
      my: 'ဒူးရင်းသီး နှင့် အရက်/ဘီယာ အလွန်အန္တရာယ်ကြီးမားပါသည် ⚠️',
      en: 'Durian & Alcohol (Critical Medical Hazard ⚠️)',
      th: 'ทุเรียนกับเครื่องดื่มแอลกอฮอล์ (อันตรายถึงชีวิต ⚠️)',
      zh: '榴莲与酒精同食（极度危险禁忌 ⚠️）',
      km: 'ធូរេននិងគ្រឿងស្រវឹង (គ្រោះថ្នាក់ខ្លាំង ⚠️)',
      lo: 'ທຸລຽນແລະເຫຼົ້າ/ເບຍ (ອັນຕະລາຍຮ້າຍແຮງ ⚠️)',
      es: 'Durián y Alcohol (Peligro Médico Crítico ⚠️)',
    },
    description: {
      my: 'ဒူးရင်းသီးတွင်ပါဝင်သော ဆာလ်ဖာဓာတ်သည် ခန္ဓာကိုယ်၏ အရက်ချေဖျက်သည့် အင်ဇိုင်းကို ရပ်တန့်စေသဖြင့် သွေးတိုးခြင်း၊ နှလုံးခုန်မြန်ခြင်းနှင့် အသက်အန္တရာယ်ဖြစ်စေနိုင်ပါသည်။',
      en: 'Sulfur compounds in durian severely inhibit the ALDH enzyme that metabolizes alcohol, potentially causing dangerous blood pressure surges and acute toxicity.',
      th: 'กำมะถันในทุเรียนยับยั้งเอนไซม์ ALDH ที่สลายแอลกอฮอล์ ทำให้เกิดพิษตกค้าง หัวใจเต้นผิดจังหวะ และความดันพุ่งสูงจนถึงแก่ชีวิต',
      zh: '榴莲含有高浓度硫化物，能强力抑制人体乙醛脱氢酶（ALDH），导致酒精毒性剧增、心律失常及致命危险。',
      km: 'សារធាតុកន្ធ័រក្នុងធូរេនរារាំងការបំបែកជាតិអាល់កុល បណ្តាលឱ្យឡើងសម្ពាធឈាម និងគាំងបេះដូង។',
      lo: 'ທາດມາດໃນທຸລຽນຍັບຍັ້ງການຍ່ອຍສະຫຼາຍທາດເຫຼົ້າ ອາດເຮັດໃຫ້ຄວາມດັນເລືອດຂຶ້ນສູງ ແລະເປັນອັນຕະລາຍເຖິງຊີວິດ.',
      es: 'El durián inhibe la enzima que descompone el alcohol, provocando intoxicación aguda por acetaldehído y riesgo vital.',
    },
  },
  {
    id: 'watermelon-milk',
    severity: 'medium',
    keywordsA: ['ဖရဲသီး', 'watermelon', 'แตงโม', '西瓜', 'ឪឡឹក', 'ຫມາກໂມ', 'sandia'],
    keywordsB: ['နို့', 'နွားနို့', 'milk', 'นม', '牛奶', 'ទឹកដោះគោ', 'ນົມ', 'leche'],
    title: {
      my: 'ဖရဲသီး နှင့် နို့ တွဲစားခြင်း သတိပေးချက်',
      en: 'Watermelon & Milk Incompatibility',
      th: 'แตงโมกับนม (ระวังอาการท้องร่วง)',
      zh: '西瓜与牛奶性味相克',
      km: 'ឪឡឹកនិងទឹកដោះគោ (ប្រយ័ត្នរាករូស)',
      lo: 'ຫມາກໂມແລະນົມ (ລະວັງຖອກທ້ອງ)',
      es: 'Incompatibilidad de Sandía y Leche',
    },
    description: {
      my: 'ဖရဲသီးသည် ရေဓာတ်နှင့် အအေးဓာတ်လွန်ကဲပြီး နို့နှင့်ရောပါက အစာအိမ်လှုပ်ရှားမှုကို ကမောက်ကမဖြစ်စေကာ ပြင်းထန်စွာ ဝမ်းလျှောစေနိုင်ပါသည်။',
      en: 'Watermelon has high water content and rapid gastric passage; mixing with dairy causes curdling and severe diarrhea.',
      th: 'แตงโมมีฤทธิ์เย็นและน้ำมาก เมื่อรวมกับนมทำให้การย่อยอาหารแปรปรวนและท้องเสียเฉียบพลัน',
      zh: '西瓜寒凉且利水，与温润高蛋白的牛奶同服极易引起消化紊乱及急性腹泻。',
      km: 'ឪឡឹកមានជាតិទឹកច្រើននិងត្រជាក់ ពេលលាយជាមួយទឹកដោះគោអាចបណ្តាលឱ្យរាករូសភ្លាមៗ។',
      lo: 'ຫມາກໂມມີລິດເຢັນ ເມື່ອກິນຮ່ວມກັບນົມອາດເຮັດໃຫ້ເກີດອາການທ້ອງເສຍຢ່າງກະທັນຫັນ.',
      es: 'La sandía es rica en agua y fría digestivamente; al mezclarse con leche acelera el tránsito gástrico produciendo diarrea.',
    },
  },
  {
    id: 'sprouted-potato',
    severity: 'high',
    keywordsA: ['အာလူးအညှောက်', 'အာလူးစိမ်း', 'sprouted potato', 'green potato', 'มันฝรั่งมีหน่อ', '发芽土豆', '青土豆', 'ដំឡូងបារាំងដុះពន្លក', 'ມັນຕົ້ນມີຫນໍ່', 'patata con brotes'],
    title: {
      my: 'အညှောက်ပေါက်နေသော / စိမ်းနေသော အာလူး မသုံးသင့်ပါ (Solanine အဆိပ်)',
      en: 'Sprouted / Green Potatoes Warning (Solanine Toxin)',
      th: 'มันฝรั่งงอกหน่อหรือเปลือกเขียว (สารพิษโซลานีน)',
      zh: '发芽或发青土豆严禁食用（龙葵碱毒素）',
      km: 'ដំឡូងបារាំងដុះពន្លកឬខៀវ (ជាតិពុល Solanine)',
      lo: 'ມັນຕົ້ນມີຫນໍ່ຫຼືເປືອກຂຽວ (ສານພິດໂຊລານີນ)',
      es: 'Patatas con Brotes o Verdes (Toxina Solanina)',
    },
    description: {
      my: 'အညှောက်ပေါက်နေသော သို့မဟုတ် အခွံစိမ်းနေသော အာလူးများတွင် ဆိုလာနင်း (Solanine) အဆိပ်ဓာတ် အလွန်မြင့်မားသဖြင့် အစာအဆိပ်သင့်ပြီး အော့အန်ခြင်း၊ ဝမ်းလျှောခြင်း ဖြစ်စေနိုင်ပါသည်။',
      en: 'Sprouted or green-tinted potatoes contain concentrated solanine glycoalkaloids which can cause severe vomiting, neurological symptoms, and gastrointestinal toxicity.',
      th: 'มันฝรั่งที่งอกหน่อหรือเปลือกเปลี่ยนเป็นสีเขียวมีสารพิษโซลานีนเข้มข้น ทำให้เกิดอาการคลื่นไส้ อาเจียน และเป็นพิษต่อระบบประสาท',
      zh: '发芽或皮呈青绿色的土豆含有大量剧毒龙葵碱（茄碱），烹调无法彻底破坏，食用易致剧烈呕吐、头晕及食物中毒。',
      km: 'ដំឡូងបារាំងដែលដុះពន្លកមានជាតិពុល Solanine ខ្ពស់ អាចបណ្តាលឱ្យក្អួតចង្អោរ និងពុលប្រព័ន្ធប្រសាទ។',
      lo: 'ມັນຕົ້ນທີ່ປົ່ງຫນໍ່ມີສານພິດໂຊລານີນເຂັ້ມຂຸ້ນ ອາດເຮັດໃຫ້ຮາກ, ຖອກທ້ອງ ແລະເປັນພິດຕໍ່ລະບົບປະສາດ.',
      es: 'Las patatas con brotes o piel verde acumulan solanina, una toxina que provoca náuseas, diarrea y cefaleas severas.',
    },
  },
];

/**
 * Evaluates a list of input ingredients against the food clash rules
 */
export function checkFoodConflicts(
  ingredients: string[],
  lang: SupportedLanguage = 'my'
): FoodConflictWarning[] {
  if (!ingredients || ingredients.length === 0) return [];

  const lowerIngs = ingredients.map((i) => i.trim().toLowerCase());
  const warnings: FoodConflictWarning[] = [];

  for (const rule of FOOD_CONFLICT_RULES) {
    const matchedA = lowerIngs.filter((ing) =>
      rule.keywordsA.some((kw) => ing.includes(kw.toLowerCase()) || kw.toLowerCase().includes(ing))
    );

    if (matchedA.length === 0) continue;

    if (rule.keywordsB) {
      const matchedB = lowerIngs.filter((ing) =>
        rule.keywordsB!.some((kw) => ing.includes(kw.toLowerCase()) || kw.toLowerCase().includes(ing))
      );

      if (matchedB.length > 0) {
        warnings.push({
          severity: rule.severity,
          title: rule.title[lang] || rule.title['en'] || rule.title['my'],
          description: rule.description[lang] || rule.description['en'] || rule.description['my'],
          ingredientsInvolved: [...matchedA, ...matchedB],
        });
      }
    } else {
      // Single condition rule
      warnings.push({
        severity: rule.severity,
        title: rule.title[lang] || rule.title['en'] || rule.title['my'],
        description: rule.description[lang] || rule.description['en'] || rule.description['my'],
        ingredientsInvolved: matchedA,
      });
    }
  }

  return warnings;
}
