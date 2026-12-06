"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from "react-leaflet";
import type { LineStop } from "@/lib/schemas";

/** Mapa stanica (Leaflet + OpenStreetMap). Učitava se samo na klijentu preko next/dynamic. */
export default function StopsMap({ stops, label }: { stops: LineStop[]; label: string }) {
  const points = stops.map((s) => s.coords);
  return (
    <div role="region" aria-label={label} className="h-80 overflow-hidden rounded-2xl ring-1 ring-border sm:h-[28rem]">
      <MapContainer bounds={points} boundsOptions={{ padding: [24, 24] }} scrollWheelZoom={false} className="size-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline positions={points} pathOptions={{ color: "#1b2c52", weight: 3, opacity: 0.7, dashArray: "6 6" }} />
        {stops.map((s, i) => {
          const terminal = i === 0 || i === stops.length - 1;
          return (
            <CircleMarker
              key={s.name}
              center={s.coords}
              radius={terminal ? 8 : s.isBorder ? 5 : 6}
              pathOptions={{
                color: terminal ? "#c41e26" : "#1b2c52",
                fillColor: s.isBorder ? "#ffffff" : terminal ? "#c41e26" : "#1b2c52",
                fillOpacity: 1,
                weight: 2,
              }}
            >
              <Tooltip direction="top" offset={[0, -6]} permanent={terminal}>
                {s.name}
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
