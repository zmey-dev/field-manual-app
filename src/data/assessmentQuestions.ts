export interface ACEQuestion {
  key: string;
  label: string;
  description: string;
  category: string;
}

export const aceQuestions: ACEQuestion[] = [
  {
    key: 'childhoodSafety',
    label: 'Childhood Safety',
    description: 'Did you often feel that no one in your family loved you or thought you were important or special?',
    category: 'Household Dysfunction',
  },
  {
    key: 'emotionalNeglect',
    label: 'Emotional Neglect',
    description: 'Did you often feel that your family didn\'t look out for each other, feel close to each other, or support each other?',
    category: 'Neglect',
  },
  {
    key: 'physicalSafety',
    label: 'Physical Safety',
    description: 'Were you often pushed, grabbed, slapped, or had something thrown at you by a parent or household member?',
    category: 'Abuse',
  },
  {
    key: 'sexualBoundaries',
    label: 'Sexual Boundaries',
    description: 'Did an adult or person at least 5 years older ever touch you in a sexual way or attempt sexual contact?',
    category: 'Abuse',
  },
  {
    key: 'emotionalAbuse',
    label: 'Emotional Abuse',
    description: 'Did a parent or adult often swear at you, insult you, put you down, or act in a way that made you afraid of being physically hurt?',
    category: 'Abuse',
  },
  {
    key: 'witnessedViolence',
    label: 'Witnessed Violence',
    description: 'Was your mother (or stepmother) often pushed, grabbed, slapped, or had something thrown at her?',
    category: 'Household Dysfunction',
  },
  {
    key: 'parentalSubstance',
    label: 'Parental Substance Use',
    description: 'Did you live with anyone who was a problem drinker, alcoholic, or who used street drugs?',
    category: 'Household Dysfunction',
  },
  {
    key: 'parentalMentalHealth',
    label: 'Parental Mental Health',
    description: 'Was a household member depressed, mentally ill, or did a household member attempt suicide?',
    category: 'Household Dysfunction',
  },
  {
    key: 'parentalIncarceration',
    label: 'Parental Incarceration',
    description: 'Did a household member go to prison?',
    category: 'Household Dysfunction',
  },
  {
    key: 'parentalSeparation',
    label: 'Parental Separation',
    description: 'Were your parents ever separated or divorced?',
    category: 'Household Dysfunction',
  },
];

export const bodySymptomOptions = [
  'Chronic headaches',
  'Jaw tension / TMJ',
  'Neck and shoulder pain',
  'Chest tightness',
  'Stomach issues / IBS',
  'Lower back pain',
  'Chronic fatigue',
  'Sleep difficulties',
  'Muscle tension',
  'Numbness or tingling',
  'Startling easily',
  'Difficulty breathing deeply',
];

export const emotionalPatternOptions = [
  'Anxiety or panic',
  'Depression or low mood',
  'Emotional numbness',
  'Intense anger',
  'Shame or guilt',
  'Fear of abandonment',
  'Difficulty trusting',
  'People-pleasing',
  'Perfectionism',
  'Hypervigilance',
  'Dissociation',
  'Emotional flashbacks',
];

export const relationshipPatternOptions = [
  'Difficulty with intimacy',
  'Codependency',
  'Avoiding conflict',
  'Controlling behavior',
  'Difficulty setting boundaries',
  'Choosing unavailable partners',
  'Fear of vulnerability',
  'Self-isolation',
  'Over-sharing too quickly',
  'Difficulty saying no',
  'Tolerating mistreatment',
  'Caretaking others at your expense',
];

export const copingStrategyOptions = [
  'Exercise / physical activity',
  'Journaling',
  'Meditation / mindfulness',
  'Talking to friends',
  'Therapy / counseling',
  'Creative expression',
  'Time in nature',
  'Reading',
  'Deep breathing',
  'Substance use',
  'Overworking',
  'Emotional eating',
  'Shopping / spending',
  'Social media scrolling',
  'Self-isolation',
  'Sleeping excessively',
];

export const careerValues = [
  'Helping others',
  'Creativity',
  'Independence',
  'Stability',
  'Leadership',
  'Learning',
  'Work-life balance',
  'Financial security',
  'Making a difference',
  'Recognition',
  'Teamwork',
  'Problem-solving',
  'Flexibility',
  'Physical activity',
  'Structure and routine',
];

export const jobDatabase = [
  { title: 'Therapist / Counselor', category: 'Helping', description: 'Help others work through emotional and psychological challenges.' },
  { title: 'Social Worker', category: 'Helping', description: 'Support individuals and communities in need.' },
  { title: 'Life Coach', category: 'Helping', description: 'Guide people toward achieving their personal goals.' },
  { title: 'Trauma-Informed Educator', category: 'Education', description: 'Create safe learning environments for students.' },
  { title: 'Peer Support Specialist', category: 'Helping', description: 'Use lived experience to help others in recovery.' },
  { title: 'Art Therapist', category: 'Creative', description: 'Use creative expression as a healing modality.' },
  { title: 'Yoga / Somatic Teacher', category: 'Body', description: 'Help others reconnect with their bodies safely.' },
  { title: 'Writer / Author', category: 'Creative', description: 'Share stories and knowledge through written word.' },
  { title: 'Nonprofit Manager', category: 'Leadership', description: 'Lead organizations that make a positive impact.' },
  { title: 'Community Organizer', category: 'Helping', description: 'Build community connections and advocate for change.' },
  { title: 'Nurse / Healthcare Worker', category: 'Helping', description: 'Provide direct care and support to those who are unwell.' },
  { title: 'UX Designer', category: 'Creative', description: 'Design digital experiences that are intuitive and accessible.' },
  { title: 'Data Analyst', category: 'Analytical', description: 'Find patterns and insights in complex data.' },
  { title: 'Software Developer', category: 'Technical', description: 'Build tools and systems that solve problems.' },
  { title: 'Environmental Scientist', category: 'Science', description: 'Study and protect the natural world.' },
  { title: 'Veterinarian', category: 'Helping', description: 'Care for animals and their health.' },
  { title: 'Chef / Culinary Professional', category: 'Creative', description: 'Create nourishing meals and culinary experiences.' },
  { title: 'Personal Trainer', category: 'Body', description: 'Help others build physical strength and confidence.' },
  { title: 'Mediator', category: 'Helping', description: 'Help people resolve conflicts constructively.' },
  { title: 'Researcher', category: 'Analytical', description: 'Investigate questions and expand human knowledge.' },
];
