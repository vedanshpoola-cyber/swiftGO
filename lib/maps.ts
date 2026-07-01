declare global {
  interface Window {
    google?: typeof google;
    __swiftGoMapsPromise?: Promise<typeof google>;
  }
}

export type LatLng = {
  lat: number;
  lng: number;
};

export function loadGoogleMaps() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only load in the browser"));
  }

  if (window.google?.maps) return Promise.resolve(window.google);
  if (window.__swiftGoMapsPromise) return window.__swiftGoMapsPromise;

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) return Promise.reject(new Error("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"));

  window.__swiftGoMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => (window.google ? resolve(window.google) : reject(new Error("Google Maps failed to load")));
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });

  return window.__swiftGoMapsPromise;
}

export function getCurrentLocation(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        }),
      () => reject(new Error("Unable to access current location")),
      { enableHighAccuracy: true, timeout: 12_000 }
    );
  });
}

export function haversineDistanceKm(origin: LatLng, destination: LatLng) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(destination.lat - origin.lat);
  const dLng = toRadians(destination.lng - origin.lng);
  const lat1 = toRadians(origin.lat);
  const lat2 = toRadians(destination.lat);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateFare(distanceKm: number, rideType: string) {
  const multiplier = rideType === "Swift XL" ? 1.45 : rideType === "Swift Bike" ? 0.68 : 1;
  return Number((4.5 + distanceKm * 1.65 * multiplier).toFixed(2));
}

export function estimateDurationMinutes(distanceKm: number) {
  return Math.max(4, Math.round(distanceKm * 3.8));
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}
