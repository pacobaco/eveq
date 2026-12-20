export type ChatMessage = {
  id: string;
  author: string;
  content: string;
  createdAt: string;
};

export type LiveSession = {
  id: string;
  date: string;
  title: string;
  streamUrl: string;
  vodUrl: string;
  videoId: string;
  durationMinutes: number | null;
  platform: 'youtube' | 'twitch' | 'kick' | 'owncast' | 'hls';
  discordChannelId: string;
  discordThreadId: string;
  archivedAt: string;
  chat: ChatMessage[];
  setList: string[];
};

export type LiveLesson = {
  slug: string;
  title: string;
  sessionDate: string;
  key: string;
  bpm: number | null;
  tab: string;
  notes: string;
  gear: string;
};

export type OverlayState = {
  title: string;
  key: string;
  bpm: string;
  amp: string;
  pedals: string[];
  updatedAt: string;
};

export type GoingLiveRecord = {
  sessionId: string;
  announcedAt: string;
  webhookPosted: boolean;
};

export type LiveStore = {
  list(): LiveSession[] | Promise<LiveSession[]>;
  get(id: string): LiveSession | null | Promise<LiveSession | null>;
  upsert(session: LiveSession): void | Promise<void>;
};
