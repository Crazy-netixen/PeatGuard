"use client";

import { useMutation } from "convex/react";
import { useCallback, useEffect, useState } from "react";

import { api } from "@/convex/_generated/api";
import type { GeoPoint } from "@/types/domain";

type GeolocationState = {
  location: GeoPoint | null;
  error: string | null;
  loading: boolean;
};

export function useGeolocation(enabled: boolean) {
  const updateLocation = useMutation(api.locations.updateMyLocation);
  const [state, setState] = useState<GeolocationState>({
    location: null,
    error: null,
    loading: false
  });

  const requestLocation = useCallback(async () => {
    if (!enabled) return;
    if (!("geolocation" in navigator)) {
      setState((current) => ({ ...current, error: "Geolocation is not supported by this browser." }));
      return;
    }

    setState((current) => ({ ...current, loading: true, error: null }));
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lon: position.coords.longitude
        };
        setState({ location, error: null, loading: false });
        void updateLocation(location);
      },
      (error) => {
        setState((current) => ({ ...current, error: error.message, loading: false }));
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }, [enabled, updateLocation]);

  useEffect(() => {
    void requestLocation();
    if (!enabled) return;
    const interval = window.setInterval(() => {
      void requestLocation();
    }, 60000);
    return () => window.clearInterval(interval);
  }, [enabled, requestLocation]);

  return { ...state, requestLocation };
}
