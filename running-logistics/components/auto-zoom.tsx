import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

interface RouteAutoZoomProps {
  coords: [number, number][];
  raceId: string;
}

export default function RouteAutoZoom({ coords, raceId }: RouteAutoZoomProps) {
  const map = useMap();
  const hasLoadedRef = useRef(false);
  const prevRaceIdRef = useRef(raceId);

  useEffect(() => {
    if (prevRaceIdRef.current !== raceId) {
      prevRaceIdRef.current = raceId;
      hasLoadedRef.current = false;
    }
  }, [raceId]);

  useEffect(() => {
    if (hasLoadedRef.current) return;

    if (coords && coords.length > 0) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [50, 50] });
      hasLoadedRef.current = true;
    } else {
      map.setView([33.5902, 130.4017], 13);
      hasLoadedRef.current = true;
    }
  }, [raceId, coords, map]);

  return null;
}
