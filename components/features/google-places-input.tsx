"use client";

import { useEffect, useRef } from "react";
import { loadGoogleMaps, type LatLng } from "@/lib/maps";

export function GooglePlacesInput({
  placeholder,
  onPlace
}: {
  placeholder: string;
  onPlace: (place: { address: string; location: LatLng }) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let autocomplete: google.maps.places.Autocomplete | null = null;

    loadGoogleMaps()
      .then((googleApi) => {
        if (!inputRef.current) return;
        autocomplete = new googleApi.maps.places.Autocomplete(inputRef.current, {
          fields: ["formatted_address", "geometry", "name"]
        });
        autocomplete.addListener("place_changed", () => {
          const place = autocomplete?.getPlace();
          const location = place?.geometry?.location;
          if (!location) return;

          onPlace({
            address: place.formatted_address ?? place.name ?? "",
            location: {
              lat: location.lat(),
              lng: location.lng()
            }
          });
        });
      })
      .catch(() => undefined);

    return () => {
      if (autocomplete) google.maps.event.clearInstanceListeners(autocomplete);
    };
  }, [onPlace]);

  return (
    <input
      ref={inputRef}
      className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
      placeholder={placeholder}
    />
  );
}
