// @ts-nocheck
'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Project } from '@/store/useProjectStore';
import L from 'leaflet';
import { useEffect } from 'react';

// Fix for default marker icon in Next.js
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapUpdater({ projects }: { projects: Project[] }) {
    const map = useMap();

    useEffect(() => {
        if (projects.length > 0) {
            const group = new L.FeatureGroup(projects.map(p => L.marker([p.lat, p.lng])));
            map.fitBounds(group.getBounds().pad(0.1));
        }
    }, [projects, map]);

    return null;
}

interface MapViewProps {
    projects: Project[];
}

export default function MapView({ projects }: MapViewProps) {
    // Default center (Hyderabad)
    const defaultCenter = { lat: 17.3850, lng: 78.4867 };

    return (
        // @ts-expect-error - React Leaflet v5 types mismatch with React 19 types in some envs
        <MapContainer
            center={[defaultCenter.lat, defaultCenter.lng]}
            zoom={11}
            className="w-full h-full rounded-xl z-0"
        >
            {/* @ts-expect-error - Type mismatch */}
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {projects.map((project) => (
                <Marker key={project.id} position={[project.lat, project.lng]}>
                    <Popup>
                        <div className="p-2">
                            <h3 className="font-bold text-sm mb-1">{project.name}</h3>
                            <p className="text-xs text-gray-500">{project.builder}</p>
                            <p className="text-xs font-semibold text-green-600 mt-1">{project.price}</p>
                        </div>
                    </Popup>
                </Marker>
            ))}

            <MapUpdater projects={projects} />
        </MapContainer>
    );
}
