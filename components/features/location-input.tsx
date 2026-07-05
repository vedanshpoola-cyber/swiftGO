"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { LocateFixed, Loader2 } from "lucide-react";
import { loadGoogleMaps, getCurrentLocation, type LatLng } from "@/lib/maps";
import { cn } from "@/lib/utils";

export type PlaceResult = { address: string; location: LatLng };

interface Props {
  placeholder: string;
  onPlace: (place: PlaceResult) => void;
  value?: string;
  showLocateBtn?: boolean;
}

export function LocationInput({ placeholder, onPlace, value, showLocateBtn }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value ?? "");
  const [locating, setLocating] = useState(false);
  const [mapsLoaded, setMapsLoaded] = useState(false);

  // Try to load Google Maps autocomplete if API key is present
  useEffect(() => {
    loadGoogleMaps()
      .then((g) => {
        if (!inputRef.current) return;
        setMapsLoaded(true);
        const ac = new g.maps.places.Autocomplete(inputRef.current, {
          fields: ["formatted_address", "geometry", "name"],
        });
        ac.addListener("place_changed", () => {
          const place = ac.getPlace();
          const loc = place?.geometry?.location;
          if (!loc) return;
          const addr = place.formatted_address ?? place.name ?? inputRef.current?.value ?? "";
          setText(addr);
          onPlace({ address: addr, location: { lat: loc.lat(), lng: loc.lng() } });
        });
      })
      .catch(() => {
        // No API key — fall back to plain text + geocode on blur
        setMapsLoaded(false);
      });
  }, [onPlace]);

  // Fallback: when no Maps API, accept any typed text and use a fake location
  function handleBlur() {
    if (!mapsLoaded && text.trim().length > 3) {
      // Use a deterministic pseudo-location based on text hash so distance calc works
      const hash = [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) & 0xffffffff, 0);
      const lat = 40.7128 + ((hash & 0xff) - 128) * 0.002;
      const lng = -74.006 + (((hash >> 8) & 0xff) - 128) * 0.002;
      onPlace({ address: text, location: { lat, lng } });
    }
  }

  async function handleLocate() {
    setLocating(true);
    try {
      const loc = await getCurrentLocation();
      // Reverse geocode if Maps available
      if (window.google?.maps) {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ location: loc }, (results, status) => {
          const addr = status === "OK" && results?.[0]
            ? results[0].formatted_address
            : `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`;
          setText(addr);
          onPlace({ address: addr, location: loc });
          setLocating(false);
        });
      } else {
        const addr = `My Location (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)})`;
        setText(addr);
        onPlace({ address: addr, location: loc });
        setLocating(false);
      }
    } catch {
      // Use a default city center if geolocation denied
      const addr = "Current Location";
      const loc = { lat: 40.7128, lng: -74.006 };
      setText(addr);
      onPlace({ address: addr, location: loc });
      setLocating(false);
    }
  }

  return (
    <div className="flex items-center gap-2 w-full">
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        onBlur={handleBlur}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#6b6980]"
      />
      {showLocateBtn && (
        <button
          type="button"
          onClick={handleLocate}
          disabled={locating}
          className="shrink-0 grid size-6 place-items-center rounded-[8px] bg-[#afa5ff]/15 text-[#afa5ff] disabled:opacity-50"
          aria-label="Use my location"
        >
          {locating
            ? <Loader2 className="size-3 animate-spin" />
            : <LocateFixed className="size-3" />}
        </button>
      )}
    </div>
  );
}
