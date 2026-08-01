import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

interface GeoInfo {
  city: string;
  country: string;
  region: string;
  ip: string;
}

// Track session start time locally
const sessionStartTime = typeof window !== "undefined" ? Date.now() : 0;

function getClientUuid(): string {
  if (typeof window === "undefined") return "server-side";
  let uuid = localStorage.getItem("analytics_client_uuid");
  if (!uuid) {
    uuid = "client_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    localStorage.setItem("analytics_client_uuid", uuid);
  }
  return uuid;
}

async function fetchGeoWithTimeout(): Promise<GeoInfo> {
  const defaultGeo: GeoInfo = { city: "Unknown", country: "Unknown", region: "Unknown", ip: "Unknown" };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);

    const res = await fetch("https://ipwho.is/", { signal: controller.signal }).catch(() => null);
    clearTimeout(timeoutId);

    if (res && res.ok) {
      const data = await res.json();
      if (data && data.success !== false) {
        return {
          city: data.city || "Unknown",
          country: data.country || "Unknown",
          region: data.region || "Unknown",
          ip: data.ip || "Unknown"
        };
      }
    }
  } catch {
    // Fallback
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1000);
    const res = await fetch("https://ipapi.co/json/", { signal: controller.signal }).catch(() => null);
    clearTimeout(timeoutId);

    if (res && res.ok) {
      const data = await res.json();
      return {
        city: data.city || "Unknown",
        country: data.country_name || "Unknown",
        region: data.region || "Unknown",
        ip: data.ip || "Unknown"
      };
    }
  } catch {
    // Ignore
  }

  return defaultGeo;
}

export async function trackClick(event: string, target?: string) {
  try {
    const locData = await fetchGeoWithTimeout();
    const clientUuid = getClientUuid();
    const sessionDuration = sessionStartTime > 0 ? Math.floor((Date.now() - sessionStartTime) / 1000) : 0;

    const payload = {
      event,
      target: target || "",
      timestamp: new Date().toISOString(),
      city: locData.city,
      country: locData.country,
      region: locData.region,
      ip: locData.ip,
      clientUuid,
      sessionDuration
    };

    // 1. Backup to LocalStorage
    try {
      const existing = localStorage.getItem("local_analytics_clicks");
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(payload);
      localStorage.setItem("local_analytics_clicks", JSON.stringify(list.slice(0, 100)));
    } catch {
      // Ignore
    }

    // 2. Push to Firestore
    await addDoc(collection(db, "clicks"), payload);
  } catch (err) {
    console.error("Analytics tracking failed:", err);
  }
}
