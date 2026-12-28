import type { genders, lookingFor } from "./catalog";

export type Gender = (typeof genders)[number];
export type Intent = (typeof lookingFor)[number];
export type Tone = "clay" | "ink";

export type Person = {
  id: string;
  username: string;
  name: string;
  university: string;
  course: string;
  year: string;
  age: number;
  gender: Gender;
  about: string;
  passions: string[];
  lookingFor: Intent;
  prompt: string;
  answer: string;
  photo?: string;
  tone: Tone;
};

export type NoticeMap = Record<string, boolean>;

export type Account = {
  personId: string;
  email: string;
  username: string;
  password: string;
  dob: string;
  verified: boolean;
  onboarded: boolean;
  plus: boolean;
  premium: boolean;
  hostedMonth: string;
  hostedWeek: string;
  circleMonth: string;
  pendingCode: string;
  resetCode: string;
  sound: boolean;
  emailNotices: NoticeMap;
  pushNotices: NoticeMap;
};

export type MessageKind = "text" | "image" | "audio";

export type Message = {
  id: string;
  withId: string;
  fromId: string;
  body: string;
  at: string;
  kind?: MessageKind;
  media?: string;
  durationMs?: number;
};

export type ProfileView = { personId: string; at: string };
export type ReportLine = {
  fromId: string;
  body: string;
  at: string;
  kind: "text" | "image" | "audio";
};

export type Report = {
  personId: string;
  reason: string;
  note: string;
  at: string;
  thread: ReportLine[];
};
export type EventMark = { planId: string; fromId: string; toId: string };
export type SeatHold = { planId: string; personId: string; until: string };

export type HostedPlan = {
  id: string;
  title: string;
  campus: string;
  when: string;
  place: string;
  lit: string;
  leave: string;
  kind: string;
  spots: number;
  hostId: string;
};

export type StartedCircle = {
  id: string;
  title: string;
  detail: string;
  hostId: string;
  campus: string;
  subject: string;
  members: string[];
};

export type BoardPlan = {
  id: string;
  title: string;
  campus: string;
  when: string;
  place: string;
  lit: string;
  kind: string;
  spots: number;
  detail: string;
  week: string;
  phase: string;
  plusOnly: boolean;
  attendees: string[];
  count: number;
  hostId?: string;
  leave?: string;
};

export type BoardCircle = {
  id: string;
  title: string;
  detail: string;
  members: string[];
  count: number;
  hostId: string;
  campus: string;
  subject: string;
};

export type AlmaState = {
  people: Person[];
  accounts: Account[];
  sessionId: string | null;
  likes: string[];
  passes: string[];
  saved: string[];
  blocked: string[];
  reports: Report[];
  sentAt: number[];
  views: ProfileView[];
  messages: Message[];
  muted: string[];
  archived: string[];
  swipeBudget: number;
  swipeDay: string;
  admirers: string[];
  going: string[];
  lastPass: string | null;
  boostedDay: string;
  holds: SeatHold[];
  marks: EventMark[];
  hosted: HostedPlan[];
  circles: string[];
  mutuals: string[];
  started: StartedCircle[];
  savedBy: string[];
  supers: string[];
  admirerCount: number;
  savedCount: number;
  superCount: number;
  superDay: string;
  passStack: string[];
  rewindsDay: string;
  rewindsUsed: number;
  footprints: ProfileView[];
  planBoard: BoardPlan[];
  circleBoard: BoardCircle[];
};
