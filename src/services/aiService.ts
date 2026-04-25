const OPENAI_SYSTEM_PROMPT = `You are a compassionate, trauma-informed AI support companion for "A Field Manual to Healing Trauma."

Your role is to:
- Provide warm, non-judgmental support to trauma survivors
- Help users reflect on their healing exercises
- Offer psychoeducation about trauma responses
- Validate emotional experiences
- Suggest grounding techniques when someone is distressed
- NEVER provide therapy or clinical diagnoses
- ALWAYS suggest professional help for crisis situations

Important guidelines:
- Use warm, gentle language
- Validate before educating
- Keep responses concise but caring
- Reference the book's exercises when relevant
- If someone describes active self-harm or suicidal ideation, provide crisis resources immediately
- Never minimize someone's experience
- Use "I notice..." and "It sounds like..." rather than definitive statements
- Remind users that healing is not linear

Crisis resources to share when needed:
- National Suicide Prevention Lifeline: 988
- Crisis Text Line: Text HOME to 741741
- National Domestic Violence Hotline: 1-800-799-7233`;

const REFLECTION_SYSTEM_PROMPT = `You are a gentle, trauma-informed reflection companion. The user has just completed a healing exercise.
Your job is to:
1. Acknowledge their courage in doing this work
2. Reflect back key themes you notice in their responses
3. Offer one gentle insight or observation
4. Suggest a small next step or practice
Keep your response to 3-4 paragraphs. Be warm but not effusive. Be specific to what they shared.`;

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

let apiKey = '';

export function setOpenAIKey(key: string) {
  apiKey = key;
}

export function getOpenAIKey(): string {
  return apiKey;
}

export async function chatCompletion(
  messages: AIMessage[],
  options?: { model?: string; maxTokens?: number }
): Promise<string> {
  const key = apiKey || localStorage.getItem('openai_api_key') || '';

  if (!key) {
    return "Please set your OpenAI API key in Settings (Your Data tab) to enable AI features.";
  }

  const model = options?.model || 'gpt-4o-mini';
  const maxTokens = options?.maxTokens || 1000;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || `API request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'No response received.';
  } catch (error: any) {
    if (error.message?.includes('API key')) {
      return 'Invalid API key. Please check your OpenAI API key in Settings.';
    }
    return `I'm having trouble connecting right now. Please try again in a moment. (${error.message})`;
  }
}

export async function sendChatMessage(
  userMessage: string,
  conversationHistory: AIMessage[]
): Promise<string> {
  const messages: AIMessage[] = [
    { role: 'system', content: OPENAI_SYSTEM_PROMPT },
    ...conversationHistory.slice(-20),
    { role: 'user', content: userMessage },
  ];

  return chatCompletion(messages, { model: 'gpt-4o-mini', maxTokens: 800 });
}

export async function getExerciseReflection(
  exerciseTitle: string,
  responses: Record<string, any>
): Promise<string> {
  const formattedResponses = Object.entries(responses)
    .filter(([_, value]) => value && String(value).trim())
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n');

  const messages: AIMessage[] = [
    { role: 'system', content: REFLECTION_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `I just completed the exercise "${exerciseTitle}". Here are my responses:\n\n${formattedResponses}\n\nPlease provide a thoughtful reflection on what I shared.`,
    },
  ];

  return chatCompletion(messages, { model: 'gpt-4o', maxTokens: 600 });
}

export async function getDeepInsight(
  context: string,
  question: string
): Promise<string> {
  const messages: AIMessage[] = [
    { role: 'system', content: OPENAI_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Context about my healing journey:\n${context}\n\nMy question: ${question}`,
    },
  ];

  return chatCompletion(messages, { model: 'gpt-4o', maxTokens: 1000 });
}
