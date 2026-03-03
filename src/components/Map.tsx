import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import stadiumData from '../data/stadiums.json';
import { X, MapPin } from 'lucide-react';

interface Stadium {
    id: string;
    name: string;
    city: string;
    country: string;
    coordinates: { lat: number; lng: number };
    images: string[];
    description: string;
}

export default function Map() {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<maplibregl.Map>(null);
    const [selectedStadium, setSelectedStadium] = useState<Stadium | null>(null);

    useEffect(() => {
        if (map.current) return;
        if (!mapContainer.current) return;

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
            center: [10, 50],
            zoom: 3,
        });

        // Add navigation control
        map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

        // Cast imported data
        const data = stadiumData as unknown as Stadium[];

        data.forEach((stadium) => {
            const marker = new maplibregl.Marker({ color: "#e11d48" }) // Rose-600
                .setLngLat([stadium.coordinates.lng, stadium.coordinates.lat])
                .addTo(map.current!);

            marker.getElement().addEventListener('click', (e) => {
                e.stopPropagation();
                setSelectedStadium(stadium);

                // Fly to location but offset slightly to the left to avoid being covered by sidebar if on desktop
                const isDesktop = window.innerWidth >= 768;
                map.current?.flyTo({
                    center: [
                        stadium.coordinates.lng + (isDesktop ? 5 : 0), // Offset longitude for sidebar padding
                        stadium.coordinates.lat
                    ],
                    essential: true,
                    speed: 0.8
                });
            });
        });

        return () => {
            // Cleanup
        };
    }, []);

    return (
        <div className="relative w-full h-[calc(100vh-80px)] overflow-hidden flex">

            {/* Map Container */}
            <div ref={mapContainer} className="w-full h-full" />

            {/* Slide-over Side Panel (Gallery) */}
            <div
                className={`
                    fixed inset-y-0 right-0 z-[100] w-full md:w-[480px] bg-white shadow-2xl 
                    transform transition-transform duration-500 ease-in-out border-l border-stone-200
                    ${selectedStadium ? 'translate-x-0' : 'translate-x-full'}
                `}
            >
                {selectedStadium && (
                    <div className="h-full flex flex-col mt-16 md:mt-20"> {/* Margin top to clear navbar if needed, or just standard padding */}

                        {/* Header */}
                        <div className="p-6 border-b border-stone-100 bg-white flex justify-between items-start shrink-0">
                            <div>
                                <h2 className="text-2xl font-black text-stone-900 tracking-tight leading-none mb-2">{selectedStadium.name}</h2>
                                <div className="flex items-center text-brand-primary font-bold uppercase tracking-wider text-xs gap-1">
                                    <MapPin size={14} />
                                    <span>{selectedStadium.city}, {selectedStadium.country}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedStadium(null)}
                                className="p-2 hover:bg-stone-100 rounded-full transition-colors text-stone-500 hover:text-stone-900"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto p-6">

                            {/* Description */}
                            <p className="text-stone-600 leading-relaxed mb-8 text-lg border-l-4 border-brand-primary pl-4 font-medium">
                                {selectedStadium.description}
                            </p>

                            {/* Images Grid */}
                            <h3 className="text-sm font-bold uppercase text-stone-400 mb-4 tracking-widest">Gallery</h3>
                            <div className="grid grid-cols-1 gap-4">
                                {selectedStadium.images.map((img, idx) => (
                                    <div key={idx} className="rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                        <img
                                            src={img}
                                            alt={`${selectedStadium.name} view ${idx + 1}`}
                                            className="w-full h-auto object-cover"
                                            loading="lazy"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Backdrop for mobile only */}
            {selectedStadium && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
                    onClick={() => setSelectedStadium(null)}
                />
            )}
        </div>
    );
}
