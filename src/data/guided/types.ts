export type GuidedCountryId = 'my' | 'th' | 'zh' | 'km' | 'lo' | 'es';
export type GuidedStyleId = 'fry' | 'soup' | 'salad' | 'curry';
export type GuidedPersonaId = 'student' | 'homemaker';

export interface GuidedDishSeed {
  id: string;
  titleMy: string;
  titleEn: string;
  titleNative?: string;
  taglineMy: string;
  taglineEn: string;
  ingredientsMy: string[];
  ingredientsEn: string[];
  prepMin: number;
  cookMin: number;
  calories: number;
}

export type CountryStylePersonaMap = Record<
  GuidedStyleId,
  Record<GuidedPersonaId, GuidedDishSeed[]>
>;
