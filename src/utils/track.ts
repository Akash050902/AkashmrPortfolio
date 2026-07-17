export async function trackClick(event: string, target?: string) {
  try {
    // Fetch client IP and location info asynchronously
    const locRes = await fetch("https://ipapi.co/json/").catch(() => null);
    const locData = locRes ? await locRes.json() : {};

    const payload = {
      event,
      target: target || "",
      timestamp: new Date().toISOString(),
      city: locData.city || "Unknown",
      country: locData.country_name || "Unknown",
      region: locData.region || "Unknown",
      ip: locData.ip || "Unknown"
    };

    await fetch("/api/analytics", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.error("Analytics tracking failed:", err);
  }
}
