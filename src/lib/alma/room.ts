const ACCESS = "alma-room-access";
const REFRESH = "alma-room-refresh";

export function roomBase() {
  const value = (import.meta.env.VITE_ROOM_API as string | undefined)?.trim();
  return value ? value.replace(/\/$/, "") : "";
}

export function roomOn() {
  return roomBase().length > 0;
}

export function saveTokens(access: string, refresh: string) {
  localStorage.setItem(ACCESS, access);
  localStorage.setItem(REFRESH, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS);
  localStorage.removeItem(REFRESH);
}

export function hasRoomToken() {
  return Boolean(localStorage.getItem(ACCESS));
}

export type RoomResult = {
  ok: boolean;
  status: number;
  error?: string;
  [key: string]: unknown;
};

export async function roomFetch(path: string, init: { method?: string; body?: unknown } = {}): Promise<RoomResult> {
  const send = async (token: string | null) => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(`${roomBase()}/api/room${path}`, {
      method: init.method ?? (init.body === undefined ? "GET" : "POST"),
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  };
  let response = await send(localStorage.getItem(ACCESS));
  if (response.status === 401 && path !== "/token/refresh/") {
    const refresh = localStorage.getItem(REFRESH);
    if (refresh) {
      const renewed = await fetch(`${roomBase()}/api/room/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (renewed.ok) {
        const tokens = (await renewed.json()) as { access?: string };
        if (tokens.access) {
          localStorage.setItem(ACCESS, tokens.access);
          response = await send(tokens.access);
        }
      } else {
        clearTokens();
      }
    }
  }
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  return { ...data, ok: response.ok && data.ok !== false, status: response.status, error: typeof data.error === "string" ? data.error : undefined };
}
