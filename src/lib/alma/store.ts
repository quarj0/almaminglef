import { create } from "zustand";
import { persist } from "zustand/middleware";
import { campusPlans, circles as circleCatalog, emailNotices, pushNotices } from "./catalog";
import { clearTokens, hasRoomToken, roomFetch, roomOn, saveTokens } from "./room";
import { roster } from "./roster";
import type { Account, AlmaState, BoardCircle, BoardPlan, Gender, HostedPlan, Intent, Message, Person, SeatHold, StartedCircle } from "./types";

type Maybe<T> = T | Promise<T>;

let refreshLive: () => Promise<boolean> = async () => false;

const blankNotices = (items: readonly { key: string }[], on: boolean) =>
  Object.fromEntries(items.map((item) => [item.key, on]));

export function ageFromDob(dob: string, now = new Date()) {
  const born = new Date(dob);
  if (Number.isNaN(born.getTime())) return 0;
  let age = now.getFullYear() - born.getFullYear();
  const month = now.getMonth() - born.getMonth();
  if (month < 0 || (month === 0 && now.getDate() < born.getDate())) age -= 1;
  return age;
}

const people = roster;

async function startCheckout(plan: "plus" | "premium", phone: string) {
  const digits = phone.replace(/\s+/g, "");
  if (!/^0\d{9}$/.test(digits)) return { ok: false as const, error: "Use a 10-digit mobile money number, starting with 0." };
  const result = await roomFetch("/checkout/", {
    body: { plan, phone: digits, callbackUrl: `${window.location.origin}/campus/plus` },
  });
  if (!result.ok) return { ok: false as const, error: result.error || "Paystack did not start." };
  if (typeof result.authorization_url === "string") window.location.assign(result.authorization_url);
  return { ok: true as const };
}

async function liveResult(path: string, body?: unknown) {
  const result = await roomFetch(path, { method: "POST", body: body ?? {} });
  if (result.ok) await refreshLive();
  return result.ok ? { ok: true as const } : { ok: false as const, error: result.error || "That did not save." };
}

const seedMessages: Message[] = [
  {
    id: "m1",
    withId: "kojo",
    fromId: "kojo",
    body: "Your studio benches note made me miss Legon rain. What are you designing this week?",
    at: "2026-12-26T18:12:00.000Z",
  },
  {
    id: "m2",
    withId: "kojo",
    fromId: "ama",
    body: "A poster for the film club. Come if you are ever in Kumasi — we argue kindly.",
    at: "2026-12-26T19:04:00.000Z",
  },
  {
    id: "m3",
    withId: "efua",
    fromId: "efua",
    body: "The Atlantic was loud today. Saving a seat in the choir loft if you visit Cape Coast.",
    at: "2026-12-27T09:20:00.000Z",
  },
];

const replyPartners = new Set(["kojo", "efua", "yaw"]);

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

const FREE_CAP = 20;
const PLUS_CAP = 80;
const PREMIUM_CAP = 200;

function dailyCap(account?: { plus?: boolean; premium?: boolean } | null) {
  if (account?.premium) return PREMIUM_CAP;
  if (account?.plus) return PLUS_CAP;
  return FREE_CAP;
}

function code() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function id() {
  return crypto.randomUUID();
}

function paceSend(sentAt: number[]) {
  const now = Date.now();
  const recent = sentAt.filter((at) => now - at < 60_000);
  if (recent.length >= 8) return { ok: false as const, error: "Slow down. Wait a minute before sending more." };
  return { ok: true as const, recent };
}

type RegisterInput = {
  name: string;
  username: string;
  email: string;
  password: string;
};

export type OnboardInput = {
  university: string;
  course: string;
  year: string;
  dob: string;
  gender: Gender;
  lookingFor: Intent;
};

export function needsOnboarding(account?: Pick<Account, "onboarded"> | null) {
  return account?.onboarded === false;
}

export function hasPlus(account?: Pick<Account, "plus"> | null) {
  return account?.plus === true;
}

export function hasPremium(account?: Pick<Account, "premium"> | null) {
  return account?.premium === true;
}

export function holdActive(holds: SeatHold[], planId: string, now = Date.now()) {
  return holds.find((hold) => hold.planId === planId && new Date(hold.until).getTime() > now);
}

export type HostInput = {
  title: string;
  when: string;
  place: string;
  lit: string;
  leave: string;
  kind: string;
  spots: number;
};

export type AlmaStore = AlmaState & {
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  me: () => Person | undefined;
  account: () => Account | undefined;
  register: (input: RegisterInput) => Maybe<{ ok: true; code: string } | { ok: false; error: string }>;
  completeOnboard: (input: OnboardInput) => Maybe<{ ok: true } | { ok: false; error: string }>;
  verify: (email: string, otp: string) => { ok: true } | { ok: false; error: string };
  signIn: (username: string, password: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  preview: () => void;
  signOut: () => void;
  requestReset: (email: string) => Maybe<{ ok: true; code: string } | { ok: false; error: string }>;
  completeReset: (email: string, otp: string, password: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  updateMe: (patch: Partial<Person>) => Maybe<{ ok: true } | { ok: false; error: string }>;
  changePassword: (current: string, next: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  setSound: (value: boolean) => void;
  setNotice: (channel: "email" | "push", key: string, value: boolean) => void;
  subscribePlus: (phone: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  subscribePremium: (phone: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  cancelPlus: () => Maybe<{ ok: true } | { ok: false; error: string }>;
  rewind: () => Maybe<{ ok: true } | { ok: false; error: string }>;
  boost: () => Maybe<{ ok: true } | { ok: false; error: string }>;
  toggleGoing: (planId: string) => Maybe<{ ok: true; heldUntil?: string } | { ok: false; error: string }>;
  markPerson: (planId: string, personId: string) => Maybe<{ ok: true; mutual: boolean } | { ok: false; error: string }>;
  hostPlan: (input: HostInput) => Maybe<{ ok: true } | { ok: false; error: string }>;
  toggleCircle: (circleId: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  startCircle: (title: string, detail: string, subject: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  sendSuper: (personId: string) => Maybe<{ ok: true; match: boolean } | { ok: false; error: string }>;
  like: (personId: string) => Maybe<{ match: boolean; limited: boolean; error?: string }>;
  pass: (personId: string) => Maybe<{ limited: boolean; error?: string }>;
  toggleSaved: (personId: string) => void;
  recordView: (personId: string) => void;
  noteVisit: (personId: string) => void;
  send: (personId: string, body: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  sendMedia: (
    personId: string,
    input: { kind: "image" | "audio"; media: string; body?: string; durationMs?: number },
  ) => Maybe<{ ok: true } | { ok: false; error: string }>;
  toggleMute: (personId: string) => void;
  toggleArchive: (personId: string) => void;
  block: (personId: string) => void;
  report: (personId: string, reason: string, note: string) => void;
  removeAccount: (username: string) => Maybe<{ ok: true } | { ok: false; error: string }>;
  canTalk: (personId: string) => boolean;
  deck: () => Person[];
  thread: (personId: string) => Message[];
  inbox: () => { person: Person; last?: Message }[];
};

const initial = (): AlmaState => ({
  people,
  accounts: [
    {
      personId: "ama",
      email: "ama.boateng@campus.example",
      username: "ama",
      password: "Campus-2026",
      dob: "2004-04-12",
      verified: true,
      onboarded: true,
      plus: false,
      premium: false,
      hostedMonth: "",
      hostedWeek: "",
      circleMonth: "",
      pendingCode: "",
      resetCode: "",
      sound: false,
      emailNotices: blankNotices(emailNotices, true),
      pushNotices: blankNotices(pushNotices, true),
    },
  ],
  sessionId: null,
  likes: ["kojo", "efua"],
  passes: [],
  saved: ["yaw", "akosua"],
  blocked: [],
  reports: [],
  sentAt: [],
  views: [
    { personId: "yaw", at: "2026-12-27T14:00:00.000Z" },
    { personId: "nana", at: "2026-12-27T11:10:00.000Z" },
    { personId: "abena", at: "2026-12-26T16:40:00.000Z" },
  ],
  messages: seedMessages,
  muted: [],
  archived: [],
  swipeBudget: 18,
  swipeDay: todayKey(),
  admirers: ["yaw", "abena", "kwesi"],
  going: [],
  lastPass: null,
  boostedDay: "",
  holds: [{ planId: "choir", personId: "nana", until: new Date(Date.now() + 60 * 60 * 1000).toISOString() }],
  marks: [{ planId: "shore-after", fromId: "efua", toId: "ama" }],
  hosted: [],
  circles: [],
  mutuals: [],
  started: [
    {
      id: "lab-night",
      title: "Lab night, no slides",
      detail: "One bug, one hour. You can leave when the hour is up.",
      hostId: "kwesi",
      campus: "Ghana Institute of Management and Public Administration",
      subject: "Cyber",
      members: ["kwesi", "kofi"],
    },
    {
      id: "ship-friday",
      title: "Ship it Friday",
      detail: "Show something that runs. No pitch, and no one has to stay past the demo.",
      hostId: "efua",
      campus: "University of Cape Coast",
      subject: "Software & IT",
      members: ["efua", "akosua"],
    },
  ],
  savedBy: ["nana", "adwoa"],
  supers: ["kwesi"],
  admirerCount: 3,
  savedCount: 2,
  superCount: 1,
  superDay: "",
  passStack: [],
  rewindsDay: "",
  rewindsUsed: 0,
  footprints: [],
  planBoard: [],
  circleBoard: [],
});

export const useAlma = create<AlmaStore>()(
  persist(
    (set, get) => ({
      ...initial(),
      hydrated: false,
      setHydrated: (value) => set({ hydrated: value }),
      me: () => {
        const { sessionId, people: list } = get();
        return list.find((person) => person.id === sessionId);
      },
      account: () => {
        const { sessionId, accounts } = get();
        return accounts.find((item) => item.personId === sessionId);
      },
      register: (input) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/join/", { body: input });
            if (!result.ok || typeof result.access !== "string" || typeof result.refresh !== "string") {
              return { ok: false as const, error: result.error || "Could not join." };
            }
            saveTokens(result.access, result.refresh);
            await refreshLive();
            return { ok: true as const, code: "" };
          })();
        }
        const username = input.username.trim().toLowerCase();
        const email = input.email.trim().toLowerCase();
        const name = input.name.trim();
        if (!name) return { ok: false, error: "Add the name classmates should see." };
        if (!/^[a-z0-9._]{3,20}$/.test(username)) {
          return { ok: false, error: "Usernames use 3–20 letters, numbers, dots, or underscores." };
        }
        if (input.password.length < 8) {
          return { ok: false, error: "Use at least 8 characters for your password." };
        }
        if (get().accounts.some((item) => item.username === username || item.email === email)) {
          return { ok: false, error: "That username or email is already on this device." };
        }
        const personId = id();
        const pendingCode = code();
        const person: Person = {
          id: personId,
          username,
          name,
          university: "",
          course: "",
          year: "",
          age: 0,
          gender: "Prefer not to say",
          about: "",
          passions: [],
          lookingFor: "All",
          prompt: "A campus corner I keep going back to",
          answer: "",
          tone: "clay",
        };
        set({
          people: [...get().people, person],
          accounts: [
            ...get().accounts,
            {
              personId,
              email,
              username,
              password: input.password,
              dob: "",
              verified: false,
              onboarded: false,
              plus: false,
              premium: false,
              hostedMonth: "",
              hostedWeek: "",
              circleMonth: "",
              pendingCode,
              resetCode: "",
              sound: false,
              emailNotices: blankNotices(emailNotices, true),
              pushNotices: blankNotices(pushNotices, false),
            },
          ],
        });
        return { ok: true, code: pendingCode };
      },
      completeOnboard: (input) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/me/", { method: "PATCH", body: input });
            if (!result.ok) return { ok: false as const, error: result.error || "Could not save your campus." };
            await refreshLive();
            return { ok: true as const };
          })();
        }
        const account = get().account();
        const me = get().me();
        if (!account || !me) return { ok: false, error: "Sign in again to finish setting up." };
        const course = input.course.trim();
        const university = input.university.trim();
        if (!university) return { ok: false, error: "Choose your campus." };
        if (!course) return { ok: false, error: "Add your course." };
        const age = ageFromDob(input.dob);
        if (age < 18) return { ok: false, error: "Alma Mingle is for students who are 18 or older." };
        set({
          people: get().people.map((person) =>
            person.id === me.id
              ? {
                  ...person,
                  university,
                  course,
                  year: input.year || "Year 1",
                  age,
                  gender: input.gender,
                  lookingFor: input.lookingFor,
                }
              : person,
          ),
          accounts: get().accounts.map((item) =>
            item.personId === account.personId ? { ...item, dob: input.dob, onboarded: true } : item,
          ),
        });
        return { ok: true };
      },
      verify: (email, otp) => {
        const target = email.trim().toLowerCase();
        const account = get().accounts.find((item) => item.email === target);
        if (!account || account.pendingCode !== otp.trim()) {
          return { ok: false, error: "That code does not match. Check the preview code and try again." };
        }
        set({
          accounts: get().accounts.map((item) =>
            item.email === target ? { ...item, verified: true, pendingCode: "" } : item,
          ),
          sessionId: account.personId,
        });
        return { ok: true };
      },
      signIn: (username, password) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/login/", { body: { username, password } });
            if (!result.ok || typeof result.access !== "string" || typeof result.refresh !== "string") {
              return { ok: false as const, error: result.error || "Those details do not match." };
            }
            saveTokens(result.access, result.refresh);
            await refreshLive();
            return { ok: true as const };
          })();
        }
        const account = get().accounts.find((item) => item.username === username.trim().toLowerCase());
        if (!account || account.password !== password) {
          return { ok: false, error: "Those details do not match an account on this device." };
        }
        if (!account.verified) {
          return { ok: false, error: "Verify your email before signing in." };
        }
        set({ sessionId: account.personId });
        return { ok: true };
      },
      preview: () => set({ sessionId: "ama" }),
      signOut: () => {
        if (roomOn()) clearTokens();
        set({ sessionId: null });
      },
      requestReset: (email) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/password/reset/", { body: { email } });
            if (!result.ok) return { ok: false as const, error: result.error || "Could not start a reset." };
            return { ok: true as const, code: typeof result.code === "string" ? result.code : "" };
          })();
        }
        const target = email.trim().toLowerCase();
        const account = get().accounts.find((item) => item.email === target);
        if (!account) return { ok: false, error: "No account uses that email on this device." };
        const resetCode = code();
        set({
          accounts: get().accounts.map((item) => (item.email === target ? { ...item, resetCode } : item)),
        });
        return { ok: true, code: resetCode };
      },
      completeReset: (email, otp, password) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/password/reset/confirm/", { body: { email, code: otp, password } });
            if (!result.ok) return { ok: false as const, error: result.error || "That code is not valid." };
            return { ok: true as const };
          })();
        }
        if (password.length < 8) return { ok: false, error: "Use at least 8 characters." };
        const target = email.trim().toLowerCase();
        const account = get().accounts.find((item) => item.email === target);
        if (!account || account.resetCode !== otp.trim()) {
          return { ok: false, error: "That reset code does not match." };
        }
        set({
          accounts: get().accounts.map((item) =>
            item.email === target ? { ...item, password, resetCode: "" } : item,
          ),
        });
        return { ok: true };
      },
      updateMe: (patch) => {
        const sessionId = get().sessionId;
        if (!sessionId) return { ok: false as const, error: "Sign in again to save your profile." };
        const apply = () =>
          set({
            people: get().people.map((person) => (person.id === sessionId ? { ...person, ...patch, id: person.id } : person)),
          });
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/me/", { method: "PATCH", body: patch });
            if (!result.ok) return { ok: false as const, error: result.error || "Could not save your profile." };
            apply();
            await refreshLive();
            return { ok: true as const };
          })();
        }
        apply();
        return { ok: true as const };
      },
      changePassword: (current, next) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/me/password/", { body: { current, password: next } });
            if (!result.ok) return { ok: false as const, error: result.error || "Could not change the password." };
            return { ok: true as const };
          })();
        }
        const account = get().account();
        if (!account) return { ok: false, error: "Sign in again to change your password." };
        if (account.password !== current) return { ok: false, error: "Current password is not right." };
        if (next.length < 8) return { ok: false, error: "Use at least 8 characters." };
        set({
          accounts: get().accounts.map((item) =>
            item.personId === account.personId ? { ...item, password: next } : item,
          ),
        });
        return { ok: true };
      },
      setSound: (value) => {
        const id = get().sessionId;
        set({
          accounts: get().accounts.map((item) => (item.personId === id ? { ...item, sound: value } : item)),
        });
        if (roomOn()) void roomFetch("/me/", { method: "PATCH", body: { sound: value } });
      },
      setNotice: (channel, key, value) => {
        const session = get().sessionId;
        set({
          accounts: get().accounts.map((item) => {
            if (item.personId !== session) return item;
            if (channel === "email") return { ...item, emailNotices: { ...item.emailNotices, [key]: value } };
            return { ...item, pushNotices: { ...item.pushNotices, [key]: value } };
          }),
        });
        if (!roomOn()) return;
        const account = get().account();
        if (!account) return;
        const body = channel === "email" ? { emailNotices: account.emailNotices } : { pushNotices: account.pushNotices };
        void roomFetch("/me/", { method: "PATCH", body });
      },
      subscribePlus: (phone) => {
        if (roomOn()) return startCheckout("plus", phone);
        const account = get().account();
        if (!account) return { ok: false, error: "Sign in again before starting a plan." };
        const digits = phone.replace(/\s+/g, "");
        if (!/^0\d{9}$/.test(digits)) return { ok: false, error: "Use a 10-digit mobile money number, starting with 0." };
        set({
          accounts: get().accounts.map((item) => (item.personId === account.personId ? { ...item, plus: true } : item)),
          swipeBudget: Math.max(get().swipeBudget, PLUS_CAP),
        });
        return { ok: true };
      },
      subscribePremium: (phone) => {
        if (roomOn()) return startCheckout("premium", phone);
        const account = get().account();
        if (!account) return { ok: false, error: "Sign in again before starting a plan." };
        const digits = phone.replace(/\s+/g, "");
        if (!/^0\d{9}$/.test(digits)) return { ok: false, error: "Use a 10-digit mobile money number, starting with 0." };
        set({
          accounts: get().accounts.map((item) =>
            item.personId === account.personId ? { ...item, plus: true, premium: true } : item,
          ),
          swipeBudget: Math.max(get().swipeBudget, PREMIUM_CAP),
        });
        return { ok: true };
      },
      cancelPlus: () => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/billing/cancel/", { method: "POST", body: {} });
            if (!result.ok) return { ok: false as const, error: result.error || "Could not end the plan." };
            await refreshLive();
            return { ok: true as const };
          })();
        }
        const account = get().account();
        if (!account) return { ok: false as const, error: "Sign in again to change a plan." };
        set({
          accounts: get().accounts.map((item) =>
            item.personId === account.personId ? { ...item, plus: false, premium: false } : item,
          ),
          boostedDay: "",
        });
        return { ok: true as const };
      },
      rewind: () => {
        if (roomOn()) return liveResult("/rewind/");
        const account = get().account();
        if (!account?.plus) return { ok: false, error: "Rewind is part of Alma Plus." };
        const day = todayKey();
        const used = get().rewindsDay === day ? get().rewindsUsed : 0;
        const allowance = account.premium ? 5 : 1;
        if (used >= allowance) {
          return { ok: false, error: account.premium ? "Five rewinds are used today." : "Plus includes one rewind a day." };
        }
        const last = get().passStack[0] ?? get().lastPass;
        if (!last) return { ok: false, error: "Nothing to bring back." };
        const passStack = get().passStack.filter((item) => item !== last);
        set({
          passes: get().passes.filter((item) => item !== last),
          lastPass: passStack[0] ?? null,
          passStack,
          rewindsDay: day,
          rewindsUsed: used + 1,
        });
        return { ok: true };
      },
      boost: () => {
        if (roomOn()) return liveResult("/boost/");
        if (!get().account()?.plus) return { ok: false, error: "An evening boost is part of Alma Plus." };
        if (get().boostedDay === todayKey()) return { ok: false, error: "You are already first in line until midnight." };
        set({ boostedDay: todayKey() });
        return { ok: true };
      },
      toggleGoing: (planId) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch(`/plans/${planId}/going/`, { method: "POST", body: {} });
            if (!result.ok) return { ok: false as const, error: result.error || "That did not save." };
            await refreshLive();
            return { ok: true as const, heldUntil: typeof result.heldUntil === "string" ? result.heldUntil : undefined };
          })();
        }
        const me = get().sessionId;
        if (!me) return { ok: false, error: "Sign in again to join a plan." };
        const catalog = campusPlans.find((plan) => plan.id === planId);
        const hosted = get().hosted.find((plan) => plan.id === planId);
        const plan = catalog ?? hosted;
        if (!plan) return { ok: false, error: "That plan is no longer listed." };
        if ("phase" in plan && plan.phase === "after") return { ok: false, error: "That plan has already ended." };
        const plus = Boolean(get().account()?.plus);
        if ("plusOnly" in plan && plan.plusOnly && !plus) return { ok: false, error: "Smaller rooms are part of Alma Plus." };
        if ("week" in plan && plan.week === "next" && !plus) return { ok: false, error: "Next week opens to everyone tomorrow." };
        if (get().going.includes(planId)) {
          set({
            going: get().going.filter((item) => item !== planId),
            holds: get().holds.filter((hold) => !(hold.planId === planId && hold.personId === me)),
          });
          return { ok: true };
        }
        const attendees = "attendees" in plan ? plan.attendees : [];
        const seatsUsed = attendees.length;
        const remaining = plan.spots - seatsUsed;
        const blocking = get().holds.find(
          (hold) => hold.planId === planId && hold.personId !== me && new Date(hold.until).getTime() > Date.now(),
        );
        if (remaining <= 0) return { ok: false, error: "Every seat is spoken for." };
        if (blocking && remaining <= 1) return { ok: false, error: "The last seat is held for an hour." };
        const until = new Date(Date.now() + 60 * 60 * 1000).toISOString();
        const holdSeat = plus && remaining <= 2;
        set({
          going: [...get().going, planId],
          holds: holdSeat
            ? [...get().holds.filter((hold) => !(hold.planId === planId && hold.personId === me)), { planId, personId: me, until }]
            : get().holds,
        });
        return { ok: true, heldUntil: holdSeat ? until : undefined };
      },
      markPerson: (planId, personId) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch(`/plans/${planId}/mark/`, { body: { personId } });
            if (result.ok) await refreshLive();
            return result.ok ? { ok: true as const, mutual: Boolean(result.mutual) } : { ok: false as const, error: result.error || "Could not mark them." };
          })();
        }
        const me = get().sessionId;
        const plan = campusPlans.find((item) => item.id === planId);
        if (!me || !plan || plan.phase !== "after") return { ok: false, error: "That window has closed." };
        const ids = plan.attendees as readonly string[];
        const went = ids.includes(me) || get().going.includes(planId);
        if (!went) return { ok: false, error: "Only people who went can mark someone." };
        if (!ids.includes(personId) || personId === me) return { ok: false, error: "Pick someone who was there." };
        const marks = [...get().marks.filter((mark) => !(mark.planId === planId && mark.fromId === me)), { planId, fromId: me, toId: personId }];
        const mutual = marks.some((mark) => mark.planId === planId && mark.fromId === personId && mark.toId === me);
        let messages = get().messages;
        if (mutual && !messages.some((message) => message.withId === personId)) {
          messages = [
            ...messages,
            {
              id: id(),
              withId: personId,
              fromId: personId,
              body: "We both marked each other after the plan. Tell me one true thing about the evening.",
              at: new Date().toISOString(),
            },
          ];
        }
        set({ marks, messages });
        return { ok: true, mutual };
      },
      hostPlan: (input) => {
        if (roomOn()) return liveResult("/plans/", input);
        const account = get().account();
        const me = get().me();
        if (!account || !me) return { ok: false, error: "Sign in again to host a plan." };
        if (!account.plus) return { ok: false, error: "Hosting a plan is part of Alma Plus." };
        const today = todayKey();
        const month = today.slice(0, 7);
        if (account.premium) {
          if (account.hostedWeek) {
            const then = new Date(`${account.hostedWeek}T00:00:00`).getTime();
            if (Date.now() - then < 7 * 24 * 60 * 60 * 1000) return { ok: false, error: "Premium can host one plan a week." };
          }
        } else if (account.hostedMonth === month) {
          return { ok: false, error: "You can host one plan this month." };
        }
        const title = input.title.trim();
        const when = input.when.trim();
        const place = input.place.trim();
        const lit = input.lit.trim();
        const leave = input.leave.trim();
        if (!title || !when || !place || !lit || !leave) {
          return { ok: false, error: "Add a time, a real place, the lit meeting point, and how someone can leave early." };
        }
        const spots = Math.min(20, Math.max(4, Math.round(input.spots) || 8));
        const hosted: HostedPlan = {
          id: id(),
          title,
          campus: me.university,
          when,
          place,
          lit,
          leave,
          kind: input.kind || "Hangout",
          spots,
          hostId: me.id,
        };
        set({
          hosted: [...get().hosted, hosted],
          going: [...get().going, hosted.id],
          accounts: get().accounts.map((item) =>
            item.personId === account.personId ? { ...item, hostedMonth: month, hostedWeek: today } : item,
          ),
        });
        return { ok: true };
      },
      toggleCircle: (circleId) => {
        if (roomOn()) return liveResult(`/circles/${circleId}/join/`);
        if (!get().sessionId) return { ok: false, error: "Sign in again to join a circle." };
        if (!circleCatalog.some((circle) => circle.id === circleId) && !get().started.some((circle) => circle.id === circleId)) {
          return { ok: false, error: "That circle is not listed." };
        }
        if (!get().account()?.plus) return { ok: false, error: "Joining a circle is part of Alma Plus." };
        const joined = get().circles.includes(circleId);
        set({ circles: joined ? get().circles.filter((id) => id !== circleId) : [...get().circles, circleId] });
        return { ok: true };
      },
      startCircle: (title, detail, subject) => {
        if (roomOn()) return liveResult("/circles/", { title, detail, subject });
        const account = get().account();
        const me = get().me();
        if (!account || !me) return { ok: false, error: "Sign in again to start a circle." };
        if (!account.premium) return { ok: false, error: "Starting a circle is part of Alma Premium." };
        const month = todayKey().slice(0, 7);
        if (account.circleMonth === month) return { ok: false, error: "You can start one circle this month." };
        const name = title.trim();
        const about = detail.trim();
        const topic = subject.trim();
        if (!name || !about || !topic) return { ok: false, error: "Name the circle, who it is for, and the subject." };
        const circle: StartedCircle = {
          id: id(),
          title: name,
          detail: about,
          hostId: me.id,
          campus: me.university,
          subject: topic,
          members: [me.id],
        };
        set({
          started: [...get().started, circle],
          circles: [...get().circles, circle.id],
          accounts: get().accounts.map((item) => (item.personId === account.personId ? { ...item, circleMonth: month } : item)),
        });
        return { ok: true };
      },
      sendSuper: (personId) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch(`/people/${personId}/choice/`, { body: { decision: "super" } });
            if (result.ok) await refreshLive();
            return result.ok ? { ok: true as const, match: Boolean(result.match) } : { ok: false as const, error: result.error || "Could not send that." };
          })();
        }
        const account = get().account();
        if (!account?.premium) return { ok: false, error: "A priority introduction is part of Alma Premium." };
        if (personId === get().sessionId) return { ok: false, error: "Pick someone else." };
        if (get().superDay === todayKey()) return { ok: false, error: "Premium includes one priority introduction a day." };
        const mutual = replyPartners.has(personId) || get().admirers.includes(personId);
        const likes = get().likes.includes(personId) ? get().likes : [...get().likes, personId];
        let messages = get().messages;
        if (mutual && !messages.some((message) => message.withId === personId)) {
          messages = [
            ...messages,
            {
              id: id(),
              withId: personId,
              fromId: personId,
              body: "You sent a priority introduction, and they had already said yes. Tell me one true thing about your week.",
              at: new Date().toISOString(),
            },
          ];
        }
        set({
          superDay: todayKey(),
          likes,
          messages,
          passes: get().passes.filter((item) => item !== personId),
        });
        return { ok: true, match: mutual };
      },
      like: (personId) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch(`/people/${personId}/choice/`, { body: { decision: "like" } });
            if (result.ok) await refreshLive();
            if (!result.ok) {
              return {
                match: false,
                limited: Boolean(result.limited),
                error: result.limited ? undefined : result.error || "Could not save that.",
              };
            }
            return { match: Boolean(result.match), limited: false };
          })();
        }
        const day = todayKey();
        const cap = dailyCap(get().account());
        if (get().swipeDay !== day) set({ swipeDay: day, swipeBudget: cap });
        if (get().swipeBudget <= 0) return { match: false, limited: true };
        const mutual = replyPartners.has(personId) || get().admirers.includes(personId);
        if (get().likes.includes(personId)) return { match: mutual, limited: false };
        set({
          likes: [...get().likes, personId],
          swipeBudget: get().swipeBudget - 1,
        });
        if (mutual && !get().messages.some((message) => message.withId === personId)) {
          const mine = get().sessionId;
          if (mine) {
            set({
              messages: [
                ...get().messages,
                {
                  id: id(),
                  withId: personId,
                  fromId: personId,
                  body: "We both said yes. Tell me one true thing about your week.",
                  at: new Date().toISOString(),
                },
              ],
            });
          }
        }
        return { match: mutual, limited: false };
      },
      pass: (personId) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch(`/people/${personId}/choice/`, { body: { decision: "pass" } });
            if (result.ok) await refreshLive();
            if (!result.ok) return { limited: Boolean(result.limited), error: result.limited ? undefined : result.error || "Could not save that." };
            return { limited: false };
          })();
        }
        const day = todayKey();
        const cap = dailyCap(get().account());
        if (get().swipeDay !== day) set({ swipeDay: day, swipeBudget: cap });
        if (get().swipeBudget <= 0) return { limited: true };
        if (get().passes.includes(personId)) return { limited: false };
        set({
          passes: [...get().passes, personId],
          lastPass: personId,
          passStack: [personId, ...get().passStack.filter((item) => item !== personId)].slice(0, 5),
          swipeBudget: get().swipeBudget - 1,
        });
        return { limited: false };
      },
      toggleSaved: (personId) => {
        if (roomOn()) void roomFetch(`/people/${personId}/save/`).then(() => refreshLive());
        const saved = get().saved.includes(personId)
          ? get().saved.filter((item) => item !== personId)
          : [...get().saved, personId];
        set({ saved });
      },
      recordView: (personId) => {
        if (!get().sessionId || personId === get().sessionId) return;
        const already = get().views.some((view) => view.personId === personId);
        if (already) return;
        set({ views: [{ personId, at: new Date().toISOString() }, ...get().views] });
      },
      noteVisit: (personId) => {
        if (!get().sessionId || personId === get().sessionId) return;
        if (roomOn()) {
          void roomFetch(`/people/${personId}/visit/`).then(() => refreshLive());
          return;
        }
        if (get().account()?.premium) return;
        if (get().footprints.some((visit) => visit.personId === personId)) return;
        set({ footprints: [{ personId, at: new Date().toISOString() }, ...get().footprints] });
      },
      send: (personId, body) => {
        if (roomOn()) return liveResult("/messages/", { personId, body });
        const fromId = get().sessionId;
        const text = body.trim();
        if (!fromId || !text || !get().canTalk(personId)) return { ok: false, error: "This conversation is closed." };
        const pace = paceSend(get().sentAt);
        if (!pace.ok) return pace;
        const now = Date.now();
        set({
          sentAt: [...pace.recent, now],
          messages: [
            ...get().messages,
            { id: id(), withId: personId, fromId, body: text, at: new Date(now).toISOString(), kind: "text" },
          ],
          archived: get().archived.filter((item) => item !== personId),
        });
        return { ok: true };
      },
      sendMedia: (personId, input) => {
        if (roomOn()) return liveResult("/messages/", { personId, ...input, durationMs: input.durationMs });
        const fromId = get().sessionId;
        if (!fromId || !input.media || !get().canTalk(personId)) return { ok: false, error: "This conversation is closed." };
        const pace = paceSend(get().sentAt);
        if (!pace.ok) return pace;
        const now = Date.now();
        set({
          sentAt: [...pace.recent, now],
          messages: [
            ...get().messages,
            {
              id: id(),
              withId: personId,
              fromId,
              body: input.body?.trim() || (input.kind === "audio" ? "Voice note" : "Photo"),
              at: new Date(now).toISOString(),
              kind: input.kind,
              media: input.media,
              durationMs: input.durationMs,
            },
          ],
          archived: get().archived.filter((item) => item !== personId),
        });
        return { ok: true };
      },
      toggleMute: (personId) => {
        if (roomOn()) void roomFetch(`/people/${personId}/thread/`, { body: { action: "mute" } }).then(() => refreshLive());
        const muted = get().muted.includes(personId)
          ? get().muted.filter((item) => item !== personId)
          : [...get().muted, personId];
        set({ muted });
      },
      toggleArchive: (personId) => {
        if (roomOn()) void roomFetch(`/people/${personId}/thread/`, { body: { action: "archive" } }).then(() => refreshLive());
        const archived = get().archived.includes(personId)
          ? get().archived.filter((item) => item !== personId)
          : [...get().archived, personId];
        set({ archived });
      },
      block: (personId) => {
        if (roomOn()) void roomFetch(`/people/${personId}/block/`).then(() => refreshLive());
        set({
          blocked: get().blocked.includes(personId) ? get().blocked : [...get().blocked, personId],
          saved: get().saved.filter((item) => item !== personId),
        });
      },
      report: (personId, reason, note) => {
        if (roomOn()) void roomFetch(`/people/${personId}/report/`, { body: { reason, note } }).then(() => refreshLive());
        const thread = get()
          .messages.filter((message) => message.withId === personId)
          .sort((a, b) => a.at.localeCompare(b.at))
          .map((message) => ({
            fromId: message.fromId,
            body: message.body,
            at: message.at,
            kind: message.kind ?? "text",
          }));
        set({
          reports: [{ personId, reason, note, at: new Date().toISOString(), thread }, ...get().reports],
          blocked: get().blocked.includes(personId) ? get().blocked : [...get().blocked, personId],
        });
      },
      removeAccount: (username) => {
        if (roomOn()) {
          return (async () => {
            const result = await roomFetch("/me/delete/", { body: { username } });
            if (!result.ok) return { ok: false as const, error: result.error || "Could not delete the account." };
            clearTokens();
            set({ sessionId: null });
            return { ok: true as const };
          })();
        }
        const account = get().account();
        const me = get().me();
        if (!account || !me || username.trim().toLowerCase() !== me.username) {
          return { ok: false, error: "Type your username exactly to confirm." };
        }
        if (me.id === "ama") {
          return { ok: false, error: "The preview profile stays so you can keep looking around." };
        }
        set({
          sessionId: null,
          people: get().people.filter((person) => person.id !== me.id),
          accounts: get().accounts.filter((item) => item.personId !== me.id),
        });
        return { ok: true };
      },
      canTalk: (personId) => {
        if (!personId || get().blocked.includes(personId)) return false;
        if (roomOn()) return get().mutuals.includes(personId) || get().messages.some((message) => message.withId === personId);
        if (get().messages.some((message) => message.withId === personId)) return true;
        return get().likes.includes(personId) && replyPartners.has(personId);
      },
      deck: () => {
        const { sessionId, people: list, likes, passes, blocked, accounts } = get();
        const hidden = new Set([sessionId, ...likes, ...passes, ...blocked].filter(Boolean));
        const unfinished = new Set(accounts.filter((item) => item.onboarded === false).map((item) => item.personId));
        return list.filter((person) => !hidden.has(person.id) && !unfinished.has(person.id));
      },
      thread: (personId) =>
        get()
          .messages.filter((message) => message.withId === personId)
          .sort((a, b) => a.at.localeCompare(b.at)),
      inbox: () => {
        const ids = new Set<string>();
        for (const like of get().likes) ids.add(like);
        for (const message of get().messages) ids.add(message.withId);
        const rows: { person: Person; last?: Message }[] = [];
        for (const personId of ids) {
          if (!get().canTalk(personId)) continue;
          const person = get().people.find((item) => item.id === personId);
          if (!person) continue;
          rows.push({ person, last: get().thread(personId).at(-1) });
        }
        return rows.sort((a, b) => (b.last?.at ?? "").localeCompare(a.last?.at ?? ""));
      },
    }),
    {
      name: "alma-mingle",
      version: 13,
      migrate: (persistedState, version) => {
        const state = persistedState as AlmaState;
        if (!state?.accounts || !state.people) return state;
        if (version < 2) {
          const byId = new Map(state.people.map((person) => [person.id, person]));
          state.accounts = state.accounts.map((account) => {
            if (typeof account.onboarded === "boolean") return account;
            const person = byId.get(account.personId);
            const ready = Boolean(account.dob && person?.university && person.course && person.age >= 18);
            return { ...account, onboarded: ready };
          });
        }
        if (version < 3) {
          state.accounts = state.accounts.map((account) => ({ ...account, plus: account.plus ?? false }));
          state.admirers = state.admirers?.length ? state.admirers : ["yaw", "abena", "kwesi"];
          state.going = state.going ?? [];
          state.lastPass = state.lastPass ?? null;
          state.boostedDay = state.boostedDay ?? "";
        }
        if (version < 4) {
          state.accounts = state.accounts.map((account) => ({ ...account, hostedMonth: account.hostedMonth ?? "" }));
          state.holds = state.holds ?? [{ planId: "choir", personId: "nana", until: new Date(Date.now() + 60 * 60 * 1000).toISOString() }];
          state.marks = state.marks ?? [{ planId: "shore-after", fromId: "efua", toId: "ama" }];
          state.hosted = state.hosted ?? [];
        }
        if (version < 5) {
          state.circles = state.circles ?? [];
        }
        if (version < 6) {
          state.accounts = state.accounts.map((account) => ({
            ...account,
            premium: account.premium ?? false,
            hostedWeek: account.hostedWeek ?? "",
            circleMonth: account.circleMonth ?? "",
          }));
          state.started = state.started ?? [];
          state.savedBy = state.savedBy ?? ["nana", "adwoa"];
          state.supers = state.supers ?? ["kwesi"];
          state.superDay = state.superDay ?? "";
          state.passStack = state.passStack ?? [];
          state.rewindsDay = state.rewindsDay ?? "";
          state.rewindsUsed = state.rewindsUsed ?? 0;
        }
        if (version < 7) {
          state.footprints = state.footprints ?? [];
        }
        if (version < 8) {
          const seeded = [
            {
              id: "lab-night",
              title: "Lab night, no slides",
              detail: "One bug, one hour. You can leave when the hour is up.",
              hostId: "kwesi",
              campus: "Ghana Institute of Management and Public Administration",
              subject: "Cyber",
              members: ["kwesi", "kofi"],
            },
            {
              id: "ship-friday",
              title: "Ship it Friday",
              detail: "Show something that runs. No pitch, and no one has to stay past the demo.",
              hostId: "efua",
              campus: "University of Cape Coast",
              subject: "Software & IT",
              members: ["efua", "akosua"],
            },
          ];
          const current = (state.started ?? []).map((circle) => ({
            ...circle,
            campus: circle.campus || "",
            subject: circle.subject || "Another subject",
            members: circle.members ?? [circle.hostId],
          }));
          const ids = new Set(current.map((circle) => circle.id));
          state.started = [...seeded.filter((circle) => !ids.has(circle.id)), ...current];
        }
        if (version < 9) {
          state.muted = state.muted ?? [];
          state.archived = state.archived ?? [];
          state.people = state.people.map((person) => ({
            ...person,
            lookingFor: (person.lookingFor as string) === "Dating" ? "Mingle" : person.lookingFor,
          }));
          state.messages = (state.messages ?? []).map((message) => ({ ...message, kind: message.kind ?? "text" }));
        }
        if (version < 10) {
          state.people = state.people.map((person) => ({
            ...person,
            lookingFor: (person.lookingFor as string) === "Both" || (person.lookingFor as string) === "Dating" ? ((person.lookingFor as string) === "Dating" ? "Mingle" : "All") : person.lookingFor,
          }));
        }
        if (version < 11) {
          state.reports = (state.reports ?? []).map((report) => ({ ...report, thread: report.thread ?? [] }));
          state.sentAt = [];
        }
        if (version < 12) state.mutuals = state.mutuals ?? [];
        if (version < 13) {
          state.admirerCount = state.admirerCount ?? state.admirers?.length ?? 0;
          state.savedCount = state.savedCount ?? state.savedBy?.length ?? 0;
          state.superCount = state.superCount ?? state.supers?.length ?? 0;
        }
        return state;
      },
      partialize: (state) => {
        if (roomOn()) return { sessionId: state.sessionId };
        return {
        people: state.people,
        accounts: state.accounts,
        sessionId: state.sessionId,
        likes: state.likes,
        passes: state.passes,
        saved: state.saved,
        blocked: state.blocked,
        reports: state.reports,
        views: state.views,
        messages: state.messages,
        muted: state.muted,
        archived: state.archived,
        swipeBudget: state.swipeBudget,
        swipeDay: state.swipeDay,
        admirers: state.admirers,
        going: state.going,
        lastPass: state.lastPass,
        boostedDay: state.boostedDay,
        holds: state.holds,
        marks: state.marks,
        hosted: state.hosted,
        circles: state.circles,
        started: state.started,
        savedBy: state.savedBy,
        supers: state.supers,
        superDay: state.superDay,
        passStack: state.passStack,
        rewindsDay: state.rewindsDay,
        rewindsUsed: state.rewindsUsed,
        footprints: state.footprints,
        mutuals: state.mutuals,
        admirerCount: state.admirerCount,
        savedCount: state.savedCount,
        superCount: state.superCount,
      };
      },
      onRehydrateStorage: () => (state) => {
        if (!roomOn()) state?.setHydrated(true);
      },
    },
  ),
);

let liveTicket = 0;
refreshLive = async () => {
  if (!roomOn() || !hasRoomToken()) return false;
  const ticket = ++liveTicket;
  const data = await roomFetch("/session/");
  if (ticket !== liveTicket) return Boolean(data.ok);
  const me = data.me as {
    id: string;
    username: string;
    name: string;
    email?: string;
    university?: string;
    course?: string;
    year?: string;
    age?: number;
    gender?: Person["gender"];
    about?: string;
    passions?: string[];
    lookingFor?: Person["lookingFor"];
    prompt?: string;
    answer?: string;
    photo?: string | null;
    tone?: string;
    onboarded?: boolean;
    plus?: boolean;
    premium?: boolean;
    hostedMonth?: string;
    hostedWeek?: string;
    circleMonth?: string;
    sound?: boolean;
    emailNotices?: Record<string, boolean>;
    pushNotices?: Record<string, boolean>;
  };
  if (!data.ok || !me?.id) return false;
  const toPerson = (row: typeof me): Person => ({
    id: row.id,
    username: row.username,
    name: row.name,
    university: row.university ?? "",
    course: row.course ?? "",
    year: row.year ?? "",
    age: row.age ?? 0,
    gender: row.gender ?? "Prefer not to say",
    about: row.about ?? "",
    passions: row.passions ?? [],
    lookingFor: row.lookingFor ?? "All",
    prompt: row.prompt || "A campus corner I keep going back to",
    answer: row.answer ?? "",
    photo: row.photo || undefined,
    tone: row.tone === "ink" ? "ink" : "clay",
  });
  const others = ((data.people as Array<typeof me>) ?? []).map(toPerson).filter((person) => person.id !== me.id);
  useAlma.setState({
    sessionId: me.id,
    people: [toPerson(me), ...others],
    accounts: [
      {
        personId: me.id,
        email: me.email ?? "",
        username: me.username,
        password: "",
        dob: "",
        verified: true,
        onboarded: Boolean(me.onboarded),
        plus: Boolean(me.plus),
        premium: Boolean(me.premium),
        hostedMonth: me.hostedMonth ?? "",
        hostedWeek: me.hostedWeek ?? "",
        circleMonth: me.circleMonth ?? "",
        pendingCode: "",
        resetCode: "",
        sound: Boolean(me.sound),
        emailNotices: { ...blankNotices(emailNotices, true), ...(me.emailNotices ?? {}) },
        pushNotices: { ...blankNotices(pushNotices, false), ...(me.pushNotices ?? {}) },
      },
    ],
    likes: (data.likes as string[]) ?? [],
    passes: (data.passes as string[]) ?? [],
    mutuals: (data.mutuals as string[]) ?? [],
    saved: (data.saved as string[]) ?? [],
    blocked: (data.blocked as string[]) ?? [],
    messages: (data.messages as Message[]) ?? [],
    going: (data.going as string[]) ?? [],
    circles: (data.circles as string[]) ?? [],
    muted: (data.muted as string[]) ?? [],
    archived: (data.archived as string[]) ?? [],
    reports: (data.reports as AlmaState["reports"]) ?? [],
    admirers: (data.admirers as string[]) ?? [],
    admirerCount: Number(data.admirerCount ?? 0),
    savedBy: (data.savedBy as string[]) ?? [],
    savedCount: Number(data.savedCount ?? 0),
    supers: (data.supers as string[]) ?? [],
    superCount: Number(data.superCount ?? 0),
    views: (data.views as AlmaState["views"]) ?? [],
    footprints: (data.footprints as AlmaState["footprints"]) ?? [],
    hosted: (data.hosted as AlmaState["hosted"]) ?? [],
    started: (data.started as AlmaState["started"]) ?? [],
    holds: (data.holds as AlmaState["holds"]) ?? [],
    marks: (data.marks as AlmaState["marks"]) ?? [],
    swipeBudget: Number(data.swipeBudget ?? 0),
    swipeDay: typeof data.swipeDay === "string" ? data.swipeDay : todayKey(),
    boostedDay: typeof data.boostedDay === "string" ? data.boostedDay : "",
    superDay: typeof data.superDay === "string" ? data.superDay : "",
    rewindsDay: typeof data.rewindsDay === "string" ? data.rewindsDay : "",
    rewindsUsed: Number(data.rewindsUsed ?? 0),
    lastPass: typeof data.lastPass === "string" ? data.lastPass : null,
    passStack: (data.passStack as string[]) ?? [],
    planBoard: (data.planBoard as BoardPlan[]) ?? [],
    circleBoard: (data.circleBoard as BoardCircle[]) ?? [],
    sentAt: useAlma.getState().sentAt,
  });
  return true;
};

export async function pullRoom() {
  return refreshLive();
}

export async function openRoom() {
  if (roomOn()) {
    const ok = hasRoomToken() ? await pullRoom() : false;
    if (!ok) useAlma.setState({ sessionId: null });
  }
  useAlma.getState().setHydrated(true);
}

export function afterHydration(run: () => void) {
  if (useAlma.persist.hasHydrated()) {
    run();
    return;
  }
  const unsub = useAlma.persist.onFinishHydration(() => {
    unsub();
    run();
  });
}

export function useHydrated() {
  return useAlma((state) => state.hydrated);
}
