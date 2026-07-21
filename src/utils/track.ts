import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

interface GeoInfo {
  city: string;
  country: string;
  region: string;
  ip: string;
}

async function fetchGeoWithTimeout(): Promise<GeoInfo> {
  const defaultGeo: GeoInfo = { city: "Unknown", country: "Unknown", region: "Unknown", ip: "Unknown" };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);

    // Try ipwho.is first (CORS friendly)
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
    // Fallback attempt to ipapi.co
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
    // Ignore error and use default
  }

  return defaultGeo;
}

export async function trackClick(event: string, target?: string) {
  try {
    const locData = await fetchGeoWithTimeout();

    const payload = {
      event,
      target: target || "",
      timestamp: new Date().toISOString(),
      city: locData.city,
      country: locData.country,
      region: locData.region,
      ip: locData.ip
    };

    // 1. Backup to LocalStorage (Guarantees local persistence even if offline/blocked)
    try {
      const existing = localStorage.getItem("local_analytics_clicks");
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(payload);
      // Keep last 100 entries locally
      localStorage.setItem("local_analytics_clicks", JSON.stringify(list.slice(0, 100)));
    } catch {
      // Storage access blocked or quota exceeded
    }

    // 2. Push to Firestore
    await addDoc(collection(db, "clicks"), payload);
  } catch (err) {
    console.error("Analytics tracking failed:", err);
  }
}
