import React, { useEffect, useRef } from "react";
import { Loader } from "@googlemaps/js-api-loader";

interface GoogleMapsProps {
    lat: number;
    lng: number;
    title: string;
}

const GoogleMaps: React.FC<GoogleMapsProps> = ({ lat, lng, title }) => {

    const mapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const initializeMap = async () => {
            const loader = new Loader({
                apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string,
                version: "weekly",
            })

            const { Map } = await loader.importLibrary('maps') as google.maps.MapsLibrary;
            const { AdvancedMarkerElement } = await loader.importLibrary("marker") as google.maps.MarkerLibrary;


            // Marker
            const position = new google.maps.LatLng({ lat: lat, lng: lng });

            const options: google.maps.MapOptions = {
                center: position,
                zoom: 30,
                mapId: "SHKAM_MAPS",
                mapTypeId: google.maps.MapTypeId.SATELLITE
            }

            const map = new Map(mapRef.current as HTMLDivElement, options);

            const marker = new AdvancedMarkerElement({
                map: map,
                position: position,
                title: title,
            });

        }

        initializeMap();

    }, [lat, lng, title]);

    return (
        <div className="h-[600px]" ref={mapRef}></div>
    );
}

export default GoogleMaps;