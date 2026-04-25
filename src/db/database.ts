import Dexie, { type Table } from 'dexie';
import type {
  TraumaProfile,
  ExerciseEntry,
  ChatMessage,
  HealingPlan,
  FeedbackEntry,
  AppSettings,
  UsageMetric,
} from '../types';

export class FieldManualDatabase extends Dexie {
  traumaProfiles!: Table<TraumaProfile, number>;
  exerciseEntries!: Table<ExerciseEntry, number>;
  chatMessages!: Table<ChatMessage, number>;
  healingPlans!: Table<HealingPlan, number>;
  feedback!: Table<FeedbackEntry, number>;
  settings!: Table<AppSettings, number>;
  usageMetrics!: Table<UsageMetric, number>;

  constructor() {
    super('FieldManualDB');

    this.version(1).stores({
      traumaProfiles: '++id, createdAt',
      exerciseEntries: '++id, exerciseId, exerciseNumber, createdAt',
      chatMessages: '++id, timestamp',
      healingPlans: '++id, createdAt',
      feedback: '++id, timestamp, page',
      settings: '++id',
      usageMetrics: '++id, event, timestamp',
    });
  }
}

export const db = new FieldManualDatabase();

export async function getSettings(): Promise<AppSettings> {
  const existing = await db.settings.toCollection().first();
  if (existing) return existing;

  const defaults: AppSettings = {
    accessCode: '',
    tier: 'free',
    onboardingComplete: false,
    lastVisited: new Date().toISOString(),
    theme: 'light',
  };
  const id = await db.settings.add(defaults);
  return { ...defaults, id: id as number };
}

export async function updateSettings(updates: Partial<AppSettings>): Promise<void> {
  const settings = await getSettings();
  await db.settings.update(settings.id!, updates);
}

export async function getLatestProfile(): Promise<TraumaProfile | undefined> {
  return db.traumaProfiles.orderBy('createdAt').last();
}

export async function saveProfile(profile: TraumaProfile): Promise<number> {
  if (profile.id) {
    await db.traumaProfiles.update(profile.id, { ...profile, updatedAt: new Date().toISOString() });
    return profile.id;
  }
  return (await db.traumaProfiles.add(profile)) as number;
}

export async function getExerciseEntries(exerciseNumber: number): Promise<ExerciseEntry[]> {
  return db.exerciseEntries.where('exerciseNumber').equals(exerciseNumber).toArray();
}

export async function saveExerciseEntry(entry: ExerciseEntry): Promise<number> {
  if (entry.id) {
    await db.exerciseEntries.update(entry.id, { ...entry, updatedAt: new Date().toISOString() });
    return entry.id;
  }
  return (await db.exerciseEntries.add(entry)) as number;
}

export async function deleteExerciseEntry(id: number): Promise<void> {
  await db.exerciseEntries.delete(id);
}

export async function getChatHistory(): Promise<ChatMessage[]> {
  return db.chatMessages.orderBy('timestamp').toArray();
}

export async function addChatMessage(message: ChatMessage): Promise<number> {
  return (await db.chatMessages.add(message)) as number;
}

export async function clearChatHistory(): Promise<void> {
  await db.chatMessages.clear();
}

export async function getHealingPlan(): Promise<HealingPlan | undefined> {
  return db.healingPlans.orderBy('createdAt').last();
}

export async function saveHealingPlan(plan: HealingPlan): Promise<number> {
  if (plan.id) {
    await db.healingPlans.update(plan.id, { ...plan, updatedAt: new Date().toISOString() });
    return plan.id;
  }
  return (await db.healingPlans.add(plan)) as number;
}

export async function addFeedback(entry: FeedbackEntry): Promise<number> {
  return (await db.feedback.add(entry)) as number;
}

export async function trackEvent(event: string, page: string, metadata?: Record<string, any>): Promise<void> {
  await db.usageMetrics.add({
    event,
    page,
    timestamp: new Date().toISOString(),
    metadata,
  });
}

export async function exportAllData(): Promise<string> {
  const data = {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    traumaProfiles: await db.traumaProfiles.toArray(),
    exerciseEntries: await db.exerciseEntries.toArray(),
    chatMessages: await db.chatMessages.toArray(),
    healingPlans: await db.healingPlans.toArray(),
    feedback: await db.feedback.toArray(),
    settings: await db.settings.toArray(),
  };
  return JSON.stringify(data, null, 2);
}

export async function importData(jsonString: string): Promise<void> {
  const data = JSON.parse(jsonString);
  await db.transaction('rw',
    [db.traumaProfiles, db.exerciseEntries, db.chatMessages, db.healingPlans, db.feedback, db.settings],
    async () => {
      await db.traumaProfiles.clear();
      await db.exerciseEntries.clear();
      await db.chatMessages.clear();
      await db.healingPlans.clear();
      await db.feedback.clear();
      await db.settings.clear();

      if (data.traumaProfiles) await db.traumaProfiles.bulkAdd(data.traumaProfiles.map((p: any) => { delete p.id; return p; }));
      if (data.exerciseEntries) await db.exerciseEntries.bulkAdd(data.exerciseEntries.map((e: any) => { delete e.id; return e; }));
      if (data.chatMessages) await db.chatMessages.bulkAdd(data.chatMessages.map((m: any) => { delete m.id; return m; }));
      if (data.healingPlans) await db.healingPlans.bulkAdd(data.healingPlans.map((p: any) => { delete p.id; return p; }));
      if (data.feedback) await db.feedback.bulkAdd(data.feedback.map((f: any) => { delete f.id; return f; }));
      if (data.settings) await db.settings.bulkAdd(data.settings.map((s: any) => { delete s.id; return s; }));
    }
  );
}

export async function resetAllData(): Promise<void> {
  await db.transaction('rw',
    [db.traumaProfiles, db.exerciseEntries, db.chatMessages, db.healingPlans, db.feedback, db.settings, db.usageMetrics],
    async () => {
      await db.traumaProfiles.clear();
      await db.exerciseEntries.clear();
      await db.chatMessages.clear();
      await db.healingPlans.clear();
      await db.feedback.clear();
      await db.settings.clear();
      await db.usageMetrics.clear();
    }
  );
}
