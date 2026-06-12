import { Phase } from './theme';

export interface PhaseEducation {
  bodyChanges: string[];
  moodChanges: string[];
  nutrition: string[];
  exercise: string[];
  sleep: string[];
  productivity: string[];
  selfCare: string[];
  dailyTip: string;
  motivation: string;
}

export const PHASE_EDUCATION: Record<Phase, PhaseEducation> = {
  menstrual: {
    bodyChanges: [
      'Uterine lining sheds — cramps are your womb doing its job',
      'Energy dips as hormones reset',
      'Iron levels may drop with blood loss',
    ],
    moodChanges: [
      'You might feel introspective or irritable',
      'Emotional sensitivity is totally normal',
      'Restlessness can alternate with fatigue',
    ],
    nutrition: [
      'Iron-rich foods: lentils, spinach, red meat',
      'Warm soups and shiro for comfort',
      'Dark chocolate (you earned it)',
      'Avoid excess caffeine — it worsens cramps',
    ],
    exercise: [
      'Gentle yoga and stretching',
      'Short walks — movement helps cramps',
      'Skip intense HIIT if you feel drained',
    ],
    sleep: [
      'Your body needs extra rest — honor it',
      'Heat pad before bed for comfort',
      'Aim for 8+ hours this week',
    ],
    productivity: [
      'Lower expectations — survival mode is valid',
      'Batch easy tasks, save hard ones for later',
      'Journaling can help process emotions',
    ],
    selfCare: [
      'Hot bath with essential oils',
      'Cancel plans guilt-free',
      'Cozy blanket + favorite show',
    ],
    dailyTip: 'Heat therapy on your lower belly works wonders for cramps.',
    motivation: 'You are not weak for resting. You are wise.',
  },
  follicular: {
    bodyChanges: [
      'Estrogen rises — energy builds',
      'Skin may start clearing up',
      'Metabolism picks up speed',
    ],
    moodChanges: [
      'Optimism and motivation return',
      'Social energy increases',
      'Creativity often peaks',
    ],
    nutrition: [
      'Fresh fruits and smoothies',
      'Light, colorful salads',
      'Fermented foods for gut health',
      'Lean proteins for building energy',
    ],
    exercise: [
      'Great time for cardio and dance',
      'Try something new — your body can handle it',
      'Strength training feels easier now',
    ],
    sleep: [
      'Sleep quality often improves',
      'You may need slightly less rest',
      'Morning routines feel easier',
    ],
    productivity: [
      'Tackle your hardest projects now',
      'Brain fog lifts — plan ahead',
      'Great time for learning new skills',
    ],
    selfCare: [
      'Try a new hairstyle or outfit',
      'Socialize — your charm is magnetic',
      'Start a creative project',
    ],
    dailyTip: 'This is your power-up phase. Plant seeds for the month ahead.',
    motivation: 'Spring is blooming inside you. Ride the wave.',
  },
  ovulation: {
    bodyChanges: [
      'Peak fertility window — egg releases',
      'Cervical mucus becomes egg-white consistency',
      'Slight temperature rise possible',
      'Some feel a twinge on one side (mittelschmerz)',
    ],
    moodChanges: [
      'Confidence and charisma peak',
      'You might feel flirtatious or bold',
      'Communication skills shine',
    ],
    nutrition: [
      'Antioxidant-rich berries and greens',
      'Omega-3s: fish, flaxseed, walnuts',
      'Stay hydrated — your body is working hard',
      'Zinc-rich foods support egg health',
    ],
    exercise: [
      'Peak performance window — go hard!',
      'Group fitness or team sports feel great',
      'Your coordination is at its best',
    ],
    sleep: [
      'Energy is high — you may sleep less',
      'Still aim for 7-8 hours',
      'Cool room helps if you feel warm',
    ],
    productivity: [
      'Schedule important meetings today',
      'Negotiate, present, lead',
      'Your persuasion skills are unmatched',
    ],
    selfCare: [
      'Wear your favorite outfit',
      'Celebrate yourself — you are radiant',
      'Take photos — you are glowing',
    ],
    dailyTip: 'One day, one egg, one crown. Own it.',
    motivation: 'Queen of Fertility. Unstoppable. Legendary.',
  },
  luteal: {
    bodyChanges: [
      'Progesterone rises then falls',
      'Bloating and breast tenderness common',
      'Cravings intensify — blame the hormones',
      'PMS symptoms may appear in final days',
    ],
    moodChanges: [
      'Irritability and anxiety can spike',
      'Emotional rollercoaster is hormonal, not personal',
      'You might feel antisocial — that is okay',
    ],
    nutrition: [
      'Complex carbs: whole grains, sweet potato',
      'Magnesium: bananas, dark chocolate, nuts',
      'Comfort foods in moderation — no guilt',
      'Reduce salt to minimize bloating',
    ],
    exercise: [
      'Moderate exercise — pilates, swimming',
      'Listen to your body, scale back if needed',
      'Gentle movement helps mood more than rest',
    ],
    sleep: [
      'Sleep may be disrupted — try magnesium tea',
      'Wind-down routine is essential',
      'Avoid screens 1 hour before bed',
    ],
    productivity: [
      'Focus on wrapping up, not starting new',
      'Detail-oriented tasks suit this phase',
      'Be kind to yourself if focus wavers',
    ],
    selfCare: [
      'Storm season passes — prepare your nest',
      'Say no without explaining',
      'Comfort kit: tea, snacks, heating pad',
    ],
    dailyTip: 'The storm is temporary. Your strength is not.',
    motivation: "Chaos Queen energy is real. You're still magnificent.",
  },
};
