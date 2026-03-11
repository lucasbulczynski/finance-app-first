export type MarketSession = "pre" | "open" | "after" | "closed";

function getETTime(): { day: number; timeInMinutes: number } {
  const now = new Date();
  const etString = now.toLocaleString("en-US", { timeZone: "America/New_York" });
  const et = new Date(etString);
  return {
    day: et.getDay(),
    timeInMinutes: et.getHours() * 60 + et.getMinutes(),
  };
}

export function getMarketSession(): MarketSession {
  const { day, timeInMinutes } = getETTime();

  if (day === 0 || day === 6) return "closed";
  if (timeInMinutes >= 240 && timeInMinutes < 570) return "pre";
  if (timeInMinutes >= 570 && timeInMinutes < 960) return "open";
  if (timeInMinutes >= 960 && timeInMinutes < 1200) return "after";
  return "closed";
}

export function isMarketActive(): boolean {
  const session = getMarketSession();
  return session === "pre" || session === "open" || session === "after";
}

export function getPollInterval(): number {
  const session = getMarketSession();
  switch (session) {
    case "open": return 30_000;
    case "pre":
    case "after": return 60_000;
    default: return 0;
  }
}
