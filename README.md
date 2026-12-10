# Your Private Chef

🎥 Project Demonstration
Watch the video demonstration of Your Private Chef to learn how the website works and explore its main features.
[▶ Watch the Project Demo](https://drive.google.com/file/d/1yDNleyivRPncYgTPLANpEVuHQGNXW3e5/view?usp=sharing)

**Your Private Chef** is an AI-powered, multilingual culinary assistant web application that turns ingredients in your kitchen (or photos of your fridge and pantry) into tailored recipes, curated regional meal sets, live calorie and macro breakdowns, and hands-free cooking guidance—complete with Google Sign-In and Supabase PostgreSQL cloud recipe sync.
This project is a combination of my own creativity, Html, Css, Javascript knowledge, and AI collaboration.
---

## 1. Key Features & Recent Updates

### Navigation, Accounts & Cloud Sync
- **Streamlined Top Navigation Bar:** Direct access beside the **Your Private Chef** logo to **Your Chef**, **Healthy Picks**, and **Classic 10**, paired on the same row with **Saved Recipes**, a **7-Language Selector**, and **Sign In / Account Menu**.
- **Google Sign-In & Supabase PostgreSQL Sync:** Sign in with Google (Firebase Authentication) to automatically migrate guest bookmarks and sync your saved recipe collection across devices via authenticated backend routes backed by **Supabase PostgreSQL**.
- **7 Supported Languages with Responsive Script Typography:** Seamlessly switch between **Myanmar (`မြန်မာ`)**, **English**, **Thai (`ไทย`)**, **Chinese (`中文`)**, **Khmer (`ភាសាខ្មែរ`)**, **Lao (`ພາສາລາວ`)**, and **Spanish (`Español`)**, styled with `Fraunces`, `Manrope`, `IBM Plex Mono`, and multi-script `Noto Sans` fonts.

### Guided "Start Cooking" Flow (Country × Style × Profile)
- **Interactive 3-Dropdown Culinary Selector:**
  1. **Choose a Country (6 Cuisines):** Thailand, Myanmar, Spain, Cambodia, Laos, and China.
  2. **Choose a Cooking Style (4 Styles):** Stir-Fry & Crispy (`အကြော်`), Soup & Broth (`အပြုတ်`), Fresh Salad (`အသုပ်`), and Curry & Braise (`Curry`).
  3. **Choose a Cook Profile (2 Personas):**
     - **Student (`ကျောင်းသား`):** Reveals 10 quick, budget-friendly, minimal-prep dishes.
     - **Homemaker (`အိမ်ရှင်မ`):** Reveals 10 wholesome, full-flavored family dishes.
- **Quick Random Pick & Embedded AI Builder:** Shuffle country/style/profile combinations with one click, or scroll directly beneath the 10 dishes to generate custom AI recipes from your own pantry items.

### "Let's Cook Something Together!" (Your Chef Split Workspace)
- **Split Pantry-to-Dish Builder:** Side-by-side layout pairing an interactive ingredient & mood picker on the left with a sticky **Your Kitchen Tray** and live recipe matches on the right.
- **3D Flip-Card Kitchen Suggestion Box:** Categorized ingredient cards (**Proteins & Eggs**, **Vegetables & Greens**, **Herbs & Aromatics**) built as tactile **3D flip cards** (`rotateY(180deg)`):
  - **Front Face (Ivory):** Ingredient name, bilingual subtitle, category label, and `+` indicator with desktop hover tilt.
  - **Back Face (Espresso & Gold):** Smoothly flips when tapped to display `In Tray` confirmation and tap-to-remove feedback (with full `prefers-reduced-motion` support).
- **1-Click Pantry Combos, Flavor Moods & Smart Snap:** Pick regional combos, toggle **Flavor Moods** (*Comfort & Cozy, Spicy & Zesty, 15-Min Dash, Crispy & Savory, Light & Fresh*), or upload/capture a kitchen photo with **Smart Snap** to detect visible ingredients.

### Master-Detail AI Recipe Showcase & Cooking Tools
- **Master-Detail Generated Recipe Layout:** Browse generated dishes in a clean selector rail alongside a full editorial recipe card featuring a **Remix** button, per-serving/total **Calorie & Macro Calculator** with serving-size scaling, checkable ingredients, interactive **step-by-step instructions** with completion tracking, and **Chef's Tips**.
- **Language-Responsive Instructions:** Step-by-step directions, ingredient names, and tips automatically adapt to the active language (with on-demand translation support).
- **Dedicated Healthy Picks (`< 350 kcal`) & Classic 10:** Browse calorie-conscious dishes with range filters in **Healthy Picks** or explore signature classics in **Classic 10**.
- **Myanmar Food Safety Warnings & Hands-Free Cooking Mode:** Alerts you to traditional food pairing conflicts, and opens a distraction-free step-by-step **Cooking Mode** with built-in timers and voice narration.

---

## 2. Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8 |
| **Styling & UI** | Tailwind CSS v4, Lucide React, Motion, 3D CSS Flip Cards |
| **Backend Server** | Node.js, Express, `tsx`, `dotenv` |
| **AI Integration** | Google GenAI SDK (`@google/genai` — Gemini Flash models with local fallback engine) |
| **Auth & Database** | Firebase Authentication (Google Sign-In + server token verification) & Supabase PostgreSQL (`user_profiles`, `saved_recipes`) |

---

## 3. Project Structure

```text
├── server.ts                        # Express backend + Gemini AI & authenticated Supabase API routes
├── supabase/schema.sql              # Supabase PostgreSQL schema & Row Level Security (RLS) policies
└── src/
    ├── App.tsx                      # App shell, navigation, auth state, & recipe generation
    ├── firebase.ts                  # Firebase Auth & authenticated Bearer fetch helper
    ├── lib/
    │   ├── serverAuth.ts            # Firebase ID token & Supabase JWKS JWT verification middleware
    │   └── supabaseServer.ts        # Server-side Supabase client & recipe sanitization helpers
    ├── index.css                    # Typography, warm ivory theme tokens, & 3D flip-card utilities
    ├── components/
    │   ├── Header.tsx               # Top bar (Logo, Your Chef, Healthy Picks, Classic 10, Language, Sign In)
    │   ├── StartCookingPage.tsx     # Country × Style × Profile guided flow + 10 dishes + AI builder
    │   ├── GuidedDropdowns.tsx      # Country, cooking style, and cook profile dropdown selectors
    │   ├── CookTogetherPage.tsx     # "Let's Cook Something Together!" dedicated workspace
    │   ├── IngredientInputSection.tsx # 3D flip-card ingredient box, Smart Snap, Flavor Moods & Kitchen Tray
    │   ├── GeneratedRecipesSection.tsx # Master-detail AI recipe showcase & interactive step checklist
    │   ├── LowCalorieSection.tsx    # Healthy Picks (< 350 kcal) recipe collection
    │   ├── RecipeTemplatesSection.tsx # Classic 10 curated dishes
    │   ├── RecipeDetailModal.tsx    # Full nutrition breakdown & serving scaler modal
    │   ├── CookingModeModal.tsx     # Step-by-step hands-free cooking mode with timers & TTS
    │   └── BookmarksView.tsx        # Saved recipes drawer/modal
    ├── data/                        # Guided dishes (6 countries), presets, low-cal & template libraries
    └── utils/                       # Localization, nutrition calculator, food conflict check & audio helpers
```

---

## 4. App Screenshots

### Home & Smart Ingredients Input
Enter available ingredients, flip pantry suggestion cards, load regional combos, or snap a kitchen photo.

![Your Private Chef Home & Ingredients Screen](./docs/screenshots/01-home-ingredients.png)

### Low-Calorie Section (`< 350 kcal` Healthy Picks)
Dedicated healthy recipe collection with calorie range filters.

![Your Private Chef Low-Calorie Section](./docs/screenshots/02-low-calorie-section.png)

### Recipe Detail & Live Calorie Calculator
Full recipe breakdown with per-serving/total calories, macronutrients, serving scaler, and interactive ingredient checklist.

![Your Private Chef Recipe Detail & Calorie Calculator](./docs/screenshots/03-recipe-detail-modal.png)

---

## 5. Backend API & Supabase Architecture

### Express API Endpoints (`server.ts`)
| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `POST /api/recipe/analyze-photo` | Public | Detects visible pantry ingredients from uploaded kitchen photos via Gemini Vision. |
| `POST /api/recipe/generate` | Public | Generates tailored recipes from pantry text or Smart Snap photos via Gemini (with local fallback). |
| `POST /api/recipe/localize` | Public | Translates generated recipe titles, steps, and chef tips into the active UI language. |
| `GET /api/saved-recipes` | Bearer Token | Upserts the signed-in user's profile and returns their saved recipes from Supabase. |
| `POST /api/saved-recipes` | Bearer Token | Saves or updates a single bookmarked recipe scoped to the authenticated user. |
| `POST /api/saved-recipes/sync` | Bearer Token | Migrates guest `localStorage` bookmarks into Supabase upon Google Sign-In. |
| `DELETE /api/saved-recipes/:id` | Bearer Token | Deletes a saved recipe owned by the authenticated user. |
| `GET /api/health` | Public | Reports server, Gemini key, and Supabase connection readiness. |

### Database Tables (`supabase/schema.sql`)
- **`public.user_profiles`**: Stores signed-in user identity (`uid`, `display_name`, `photo_url`, `email`, timestamps) with RLS enabled.
- **`public.saved_recipes`**: Stores owner-scoped saved recipes (`id`, `owner_id`, metadata columns, full `recipe_data` JSONB) keyed by `(owner_id, id)` with RLS enabled.
- **Graceful Fallback**: Guests (and environments where Supabase secrets or SQL tables are not yet initialized) seamlessly save bookmarks in browser `localStorage` until cloud sync is active.

---

## 6. Local Setup & Running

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

Open `.env` (or configure Secrets in AI Studio) with your Gemini API key and Supabase credentials:
```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
SUPABASE_URL="https://your-project-ref.supabase.co"
SUPABASE_PUBLISHABLE_KEY="your_supabase_publishable_key"
SUPABASE_SECRET_KEY="your_supabase_secret_key"
SUPABASE_JWKS_URL="https://your-project-ref.supabase.co/auth/v1/.well-known/jwks.json"
```
*(Optional: You can also configure `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` in `.env`.)*

### Step 3: Initialize Supabase tables
Run the SQL script in **`supabase/schema.sql`** inside your **Supabase Dashboard -> SQL Editor** to create the `user_profiles` and `saved_recipes` tables with Row Level Security policies.

### Step 4: Start the development server
```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### Other Useful Commands
- **Type-check:** `npm run lint`
- **Production build:** `npm run build`
- **Start production server:** `npm run start`
