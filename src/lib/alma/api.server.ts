import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql, type Sql } from "@/lib/db";
import { campusPlans, circles } from "./catalog";
import { roster } from "./roster";

type ProfileRow = {
  id: string;
  user_id: string | null;
  username: string;
  name: string;
  email: string;
  university: string;
  course: string;
  year: string;
  dob: string;
  age: number;
  gender: string;
  about: string;
  passions: unknown;
  looking_for: string;
  prompt: string;
  answer: string;
  photo: string | null;
  tone: string;
  verified: boolean;
  onboarded: boolean;
  plus_until: string | Date | null;
  premium_until: string | Date | null;
  catalog: boolean;
};

export type CampusProfile = {
  id: string;
  username: string;
  name: string;
  university: string;
  course: string;
  year: string;
  age: number;
  gender: string;
  about: string;
  passions: string[];
  lookingFor: string;
  prompt: string;
  answer: string;
  photo: string | null;
  tone: string;
  catalog: boolean;
};

function passionsOf(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  if (typeof value === "string") {
    try {
      return passionsOf(JSON.parse(value));
    } catch {
      return [];
    }
  }
  return [];
}

function toProfile(row: ProfileRow): CampusProfile {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    university: row.university,
    course: row.course,
    year: row.year,
    age: row.age,
    gender: row.gender,
    about: row.about,
    passions: passionsOf(row.passions),
    lookingFor: row.looking_for,
    prompt: row.prompt,
    answer: row.answer,
    photo: row.photo,
    tone: row.tone,
    catalog: row.catalog,
  };
}

function active(until: string | Date | null) {
  if (!until) return false;
  return new Date(until).getTime() > Date.now();
}

async function ensureCampus(sql: Sql) {
  const existing = await sql<{ n: number }>`select count(*)::int as n from profiles where catalog = true`;
  if ((existing[0]?.n ?? 0) > 0) return;
  for (const person of roster) {
    await sql`
      insert into profiles (
        id, username, name, university, course, year, age, gender, about, passions,
        looking_for, prompt, answer, photo, tone, verified, onboarded, catalog
      ) values (
        ${person.id}, ${person.username}, ${person.name}, ${person.university}, ${person.course},
        ${person.year}, ${person.age}, ${person.gender}, ${person.about}, ${JSON.stringify(person.passions)}::jsonb,
        ${person.lookingFor}, ${person.prompt}, ${person.answer}, ${person.photo ?? null}, ${person.tone},
        true, true, true
      )
      on conflict (id) do nothing
    `;
  }
  for (const plan of campusPlans) {
    await sql`
      insert into plans (id, title, campus, when_label, place, lit, kind, spots, detail, plus_only, catalog)
      values (
        ${plan.id}, ${plan.title}, ${plan.campus}, ${plan.when}, ${plan.place}, ${plan.lit},
        ${plan.kind}, ${plan.spots}, ${plan.detail}, ${plan.plusOnly}, true
      )
      on conflict (id) do nothing
    `;
  }
  for (const circle of circles) {
    await sql`
      insert into circles (id, title, detail, catalog)
      values (${circle.id}, ${circle.title}, ${circle.detail}, true)
      on conflict (id) do nothing
    `;
    for (const member of circle.members) {
      await sql`
        insert into circle_members (circle_id, person_id)
        values (${circle.id}, ${member})
        on conflict do nothing
      `;
    }
  }
}

export const loadCampus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await ensureCampus(sql);
    const mine = await sql<ProfileRow>`select * from profiles where user_id = ${context.userId} limit 1`;
    const people = (await sql<ProfileRow>`select * from profiles order by name`).map(toProfile);
    const row = mine[0];
    return {
      me: row ? { ...toProfile(row), email: row.email, verified: row.verified, onboarded: row.onboarded, plus: active(row.plus_until), premium: active(row.premium_until) } : null,
      people,
    };
  });

export const saveOnboarding = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { university: string; course: string; year: string; dob: string; gender: string; lookingFor: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const university = data.university.trim();
    const course = data.course.trim();
    if (!university || !course || !data.dob) return { ok: false as const, error: "Campus, course, and date of birth are required." };
    await sql`
      update profiles set
        university = ${university},
        course = ${course},
        year = ${data.year || "Year 1"},
        dob = ${data.dob},
        gender = ${data.gender},
        looking_for = ${data.lookingFor},
        onboarded = true
      where user_id = ${context.userId}
    `;
    return { ok: true as const };
  });

export const recordSwipe = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { personId: string; decision: "like" | "pass" | "super" }) => input)
  .handler(async ({ context, data }) => {
    if (data.personId === context.userId) return { ok: false as const, error: "Pick someone else." };
    const sql = await getSql();
    const mine = await sql<{ id: string }>`select id from profiles where user_id = ${context.userId} limit 1`;
    const me = mine[0]?.id;
    if (!me) return { ok: false as const, error: "Finish your profile before saying yes." };
    await sql`
      insert into swipes (user_id, person_id, decision)
      values (${me}, ${data.personId}, ${data.decision})
      on conflict (user_id, person_id) do update set decision = excluded.decision, at = now()
    `;
    const back = await sql<{ decision: string }>`
      select decision from swipes where user_id = ${data.personId} and person_id = ${me} and decision in ('like', 'super')
    `;
    return { ok: true as const, match: data.decision !== "pass" && back.length > 0 };
  });

export const sendCampusMessage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { personId: string; body?: string; kind?: "text" | "image" | "audio"; media?: string; durationMs?: number }) => ({
    personId: input.personId,
    body: (input.body ?? "").trim(),
    kind: input.kind ?? "text",
    media: input.media ?? null,
    durationMs: input.durationMs ?? null,
  }))
  .handler(async ({ context, data }) => {
    if (data.kind === "text" && !data.body) return { ok: false as const, error: "Write something first." };
    if (data.kind !== "text" && !data.media) return { ok: false as const, error: "Attach the photo or voice note." };
    const sql = await getSql();
    const mine = await sql<{ id: string }>`select id from profiles where user_id = ${context.userId} limit 1`;
    const me = mine[0]?.id;
    if (!me) return { ok: false as const, error: "Finish your profile before writing." };
    const liked = await sql<{ decision: string }>`
      select decision from swipes where user_id = ${me} and person_id = ${data.personId} and decision in ('like', 'super')
    `;
    const theirs = await sql<{ decision: string }>`
      select decision from swipes where user_id = ${data.personId} and person_id = ${me} and decision in ('like', 'super')
    `;
    if (liked.length === 0 || theirs.length === 0) {
      return { ok: false as const, error: "Messages open after you both say yes." };
    }
    const pair = [me, data.personId].sort().join(":");
    const id = crypto.randomUUID();
    await sql`
      insert into messages (id, pair_key, from_id, to_id, body, kind, media, duration_ms)
      values (${id}, ${pair}, ${me}, ${data.personId}, ${data.body || (data.kind === "audio" ? "Voice note" : "Photo")}, ${data.kind}, ${data.media}, ${data.durationMs})
    `;
    return { ok: true as const, id };
  });
