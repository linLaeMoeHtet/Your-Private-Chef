import type { GuidedStyleId, GuidedPersonaId } from './guided/types';
import stirFryImg from '../assets/images/style_stir_fry_1796836570299.jpg';
import soupImg from '../assets/images/style_comfort_soup_1796836569715.jpg';
import saladImg from '../assets/images/style_fresh_salad_1796836569628.jpg';
import curryImg from '../assets/images/style_rich_curry_1796836570513.jpg';
import studentCookImg from '../assets/images/cook_student_1796836570188.jpg';
import homemakerCookImg from '../assets/images/cook_homemaker_1796836571543.jpg';

export const STYLE_IMAGES: Record<GuidedStyleId, string> = {
  fry: stirFryImg,
  soup: soupImg,
  salad: saladImg,
  curry: curryImg,
};

export const PERSONA_IMAGES: Record<GuidedPersonaId, string> = {
  student: studentCookImg,
  homemaker: homemakerCookImg,
};
