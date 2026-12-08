# Your Private Chef

**Your Private Chef** သည် မိမိအိမ်မီးဖိုချောင်ထဲတွင် လက်ရှိရှိနေသော ဟင်းချက်ပစ္စည်းများ (သို့မဟုတ် ရေခဲသေတ္တာ/ပစ္စည်းဓာတ်ပုံ) ကို အသုံးပြု၍ ချက်ပြုတ်နိုင်မည့် ဟင်းလျာများကို ချက်ချင်းဖန်တီးပေးပြီး ကယ်လိုရီ (Calories) နှင့် အစားအစာ ဘေးကင်းလုံခြုံရေးတို့ကိုပါ တွက်ချက်စစ်ဆေးပေးသည့် AI-powered ဟင်းချက်လက်ထောက် Web Application တစ်ခု ဖြစ်ပါသည်။

---

## 1. Overview (Project ဘာပြဿနာကို ဖြေရှင်းလဲ)

နေ့စဉ်ဘဝတွင် ကြုံတွေ့ရလေ့ရှိသော **"ရှိတဲ့ပစ္စည်းနဲ့ ဘာဟင်းချက်ရမလဲ"** ဆိုသည့် အခက်အခဲကို အဓိက ဖြေရှင်းပေးပါသည်။

- **Smart Ingredient-to-Recipe Generation:** အိမ်မှာရှိသည့် ဟင်းချက်ပစ္စည်းများကို စာရိုက်ထည့်ရုံဖြင့် ဖြစ်စေ၊ **Smart Snap** ဖြင့် ဓာတ်ပုံတင်ရုံဖြင့် ဖြစ်စေ ကိုက်ညီသော ဟင်းချက်နည်းများကို အဆင့်လိုက် ဖန်တီးပေးပါသည်။
- **Calorie & Macro Calculator:** ထွက်ပေါ်လာသော ဟင်းလျာတစ်ခုချင်းစီ၏ တစ်ပွဲစာနှင့် စုစုပေါင်း ကယ်လိုရီ (Calories)၊ Protein၊ Carbs နှင့် Fat ပမာဏများကို တွက်ချက်ဖော်ပြပေးပြီး လူဦးရေ (Servings) အလိုက် အချိုးအစား ပြောင်းလဲတွက်ချက်နိုင်ပါသည်။
- **Dedicated Low-Calorie Section (`< 350 kcal`):** ကျန်းမာရေးနှင့် ညီညွတ်ပြီး ကယ်လိုရီနည်းသော ဟင်းလျာများကိုသာ သီးသန့်စုစည်းထားသည့် **Healthy Picks** section ပါဝင်ပြီး ကယ်လိုရီအတိုင်းအတာအလိုက် စစ်ထုတ်ကြည့်ရှုနိုင်ပါသည်။
- **Food Incompatibility Check:** မြန်မာ့ရိုးရာ တွဲဖက်မစားသင့်သော အစားအစာများ (ဥပမာ - တွဲစားလျှင် ဘေးဖြစ်စေနိုင်သည့် ပါဝင်ပစ္စည်းများ) ပါဝင်နေပါက သတိပေးစစ်ဆေးပေးပါသည်။
- **Hands-Free Cooking Mode & Multi-Language:** ဟင်းချက်နေစဉ် အသံထွက်ဖတ်ပြပေးခြင်း (Voice Readout)၊ Step Timer များထားရှိခြင်းနှင့် မြန်မာဘာသာအပါအဝင် ဘာသာစကား ၇ မျိုးဖြင့် အသုံးပြုနိုင်ပါသည်။

---

## 2. Tech Stack (အသုံးပြုထားသော နည်းပညာများ)

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8 |
| **Styling & UI** | Tailwind CSS v4, Lucide React, Motion |
| **Backend Server** | Node.js, Express, `tsx`, `dotenv` |
| **AI Integration** | Google GenAI SDK (`@google/genai` — Gemini Flash models + local culinary fallback engine) |

---

## 3. App Screenshots

### Home & Smart Ingredients Input
ရှိပြီးသား ပါဝင်ပစ္စည်းများ ထည့်သွင်းခြင်း၊ နိုင်ငံအလိုက် နမူနာပစ္စည်းများ ရွေးချယ်ခြင်းနှင့် ဓာတ်ပုံတင်၍ ဟင်းပစ္စည်းရှာဖွေခြင်း မျက်နှာပြင်။

![Your Private Chef Home & Ingredients Screen](./docs/screenshots/01-home-ingredients.png)

### Low-Calorie Section (`< 350 kcal` Healthy Picks)
ကယ်လိုရီနည်းသော ဟင်းချက်နည်းများကိုသာ သီးသန့်ဖော်ပြပေးထားသည့် Section နှင့် Calorie Filter များ။

![Your Private Chef Low-Calorie Section](./docs/screenshots/02-low-calorie-section.png)

### Recipe Detail & Live Calorie Calculator
ဟင်းလျာအသေးစိတ်၊ တစ်ပွဲစာ/စုစုပေါင်း ကယ်လိုရီနှင့် Macro တွက်ချက်မှု၊ Servings ချိန်ညှိမှုနှင့် ပါဝင်ပစ္စည်း Checklist။

![Your Private Chef Recipe Detail & Calorie Calculator](./docs/screenshots/03-recipe-detail-modal.png)

---

## 4. Local Setup & Running (ကိုယ့်စက်ထဲမှာ ဘယ်လို Run ရမလဲ)

### Prerequisites
- **Node.js** (v18+ သို့မဟုတ် v20+ အကြံပြုပါသည်) နှင့် **npm**
- **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/) မှ ရယူနိုင်ပါသည်)

### Step 1: Dependencies များ Install လုပ်ပါ
```bash
npm install
```

### Step 2: Environment Variables (`.env`) သတ်မှတ်ပါ
`.env.example` ဖိုင်ကို ကူးယူ၍ `.env` ဖိုင်အသစ် ဖန်တီးပါ-
```bash
cp .env.example .env
```

ထို့နောက် `.env` ဖိုင်ထဲတွင် သင့် API Key ကို ထည့်သွင်းပါ-
```env
GEMINI_API_KEY="your_gemini_api_key_here"
```
*(Optional: OpenRouter အသုံးပြုလိုပါက `OPENROUTER_API_KEY` နှင့် `OPENROUTER_MODEL` ကိုပါ ဖြည့်သွင်းနိုင်ပါသည်။)*

### Step 3: Development Server စတင်ပါ
```bash
npm run dev
```

Browser တွင် **`http://localhost:3000`** ကို ဖွင့်၍ အသုံးပြုနိုင်ပါပြီ။

### Other Useful Commands
- **TypeScript စစ်ဆေးရန်:** `npm run lint`
- **Production Build ထုတ်ရန်:** `npm run build`
- **Production Server Run ရန်:** `npm run start`
