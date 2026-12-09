# Your Private Chef

**Your Private Chef** is an AI-powered culinary assistant web application that turns ingredients you already have in your kitchen (or photos of your fridge and pantry) into step-by-step recipes, complete with live calorie and nutrition calculations and food safety checks.

---

## 1. Overview (Problem & Solution)

Daily meal planning often starts with the same question: **"What can I cook with the ingredients I have right now?"** Your Private Chef solves this from end to end:

- **Smart Ingredient-to-Recipe Generation:** Type in available ingredients or upload a fridge/pantry photo with **Smart Snap** to detect items and generate tailored, step-by-step recipes.
- **Calorie & Macro Calculator:** Calculates per-serving and total calories, protein, carbs, and fat for every generated dish, with interactive serving size adjustments.
- **Dedicated Low-Calorie Section (`< 350 kcal`):** Features a dedicated **Healthy Picks** section showcasing calorie-conscious recipes with built-in calorie range filters.
- **Food Incompatibility Check:** Checks ingredients against traditional Myanmar food pairing hazards and warns you if unsafe combinations are detected.
- **Hands-Free Cooking Mode & Multi-Language Support:** Includes step-by-step timers, voice narration for hands-free cooking, and support for 7 languages (including English and Burmese).

---

## 2. Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8 |
| **Styling & UI** | Tailwind CSS v4, Lucide React, Motion |
| **Backend Server** | Node.js, Express, `tsx`, `dotenv` |
| **AI Integration** | Google GenAI SDK (`@google/genai` — Gemini Flash models with local culinary fallback engine) |

---

## 3. App Screenshots

### Home & Smart Ingredients Input
Enter available ingredients, load regional sample baskets, or upload a photo to detect pantry items.

![Your Private Chef Home & Ingredients Screen](./docs/screenshots/01-home-ingredients.png)

### Low-Calorie Section (`< 350 kcal` Healthy Picks)
Dedicated healthy recipe collection with calorie range filters.

![Your Private Chef Low-Calorie Section](./docs/screenshots/02-low-calorie-section.png)

### Recipe Detail & Live Calorie Calculator
Full recipe breakdown with per-serving/total calories, macronutrients, serving scaler, and interactive ingredient checklist.

![Your Private Chef Recipe Detail & Calorie Calculator](./docs/screenshots/03-recipe-detail-modal.png)

---

## 4. Local Setup & Running

### Prerequisites
- **Node.js** (v18+ or v20+ recommended) and **npm**
- A **Google Gemini API Key** (available from [Google AI Studio](https://aistudio.google.com/))

### Step 1: Install dependencies
```bash
npm install
```

### Step 2: Configure environment variables (`.env`)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Open `.env` and set your Gemini API key:
```env
GEMINI_API_KEY="your_gemini_api_key_here"
```
*(Optional: To route requests through OpenRouter, you can also configure `OPENROUTER_API_KEY` and `OPENROUTER_MODEL`.)*

### Step 3: Start the development server
```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### Other Useful Commands
- **Type-check:** `npm run lint`
- **Production build:** `npm run build`
- **Start production server:** `npm run start`
