"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";

export type MapOffice = { id: string; city: string; address: string; coords: [number, number] };

export default function OfficesMap({ offices, label }: { offices: MapOffice[]; label: string }) {
  return (
    <div role="region" aria-label={label} className="h-72 overflow-hidden rounded-2xl ring-1 ring-border sm:h-96">
      <MapContainer bounds={offices.map((o) => o.coords)} boundsOptions={{ padding: [60, 60] }} scrollWheelZoom={false} className="size-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {offices.map((o) => (
          <CircleMarker key={o.id} center={o.coords} radius={10} pathOptions={{ color: "#ffffff", fillColor: "#c41e26", fillOpacity: 1, weight: 3 }}>
            <Tooltip permanent direction="top" offset={[0, -10]}>
              <strong>Biss Tours {o.city}</strong>
              <br />
              {o.address}
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
