import React, { useRef, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Polyline, Marker, Circle } from 'react-native-maps';
import { decodePolyline, toMapCoords } from '../utils/routeUtils';
import type { LatLng, POI } from '../types';

interface Props {
  polyline: string;
  pois: POI[];
  userLocation: LatLng | null;
  triggeredPoiIds: Set<string>;
  activePOIId: string | null;
  followUser?: boolean;
}

export function RunMap({
  polyline,
  pois,
  userLocation,
  triggeredPoiIds,
  activePOIId,
  followUser = true,
}: Props) {
  const mapRef = useRef<MapView>(null);
  const routeCoords = toMapCoords(decodePolyline(polyline));

  useEffect(() => {
    if (followUser && userLocation && mapRef.current) {
      mapRef.current.animateCamera(
        {
          center: { latitude: userLocation.lat, longitude: userLocation.lng },
          zoom: 16,
        },
        { duration: 500 }
      );
    }
  }, [userLocation, followUser]);

  const initialRegion = userLocation
    ? {
        latitude: userLocation.lat,
        longitude: userLocation.lng,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }
    : routeCoords.length > 0
    ? {
        latitude: routeCoords[0].latitude,
        longitude: routeCoords[0].longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }
    : undefined;

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      initialRegion={initialRegion}
      provider="google"
      showsUserLocation={false}
      showsMyLocationButton={false}
      mapType="standard"
      customMapStyle={DARK_MAP_STYLE}
    >
      {/* Route polyline */}
      <Polyline
        coordinates={routeCoords}
        strokeColor="#3b82f6"
        strokeWidth={4}
        lineDashPattern={undefined}
      />

      {/* User position */}
      {userLocation && (
        <>
          <Circle
            center={{ latitude: userLocation.lat, longitude: userLocation.lng }}
            radius={8}
            fillColor="#3b82f6"
            strokeColor="#ffffff"
            strokeWidth={2}
            zIndex={10}
          />
          <Circle
            center={{ latitude: userLocation.lat, longitude: userLocation.lng }}
            radius={40}
            fillColor="rgba(59,130,246,0.15)"
            strokeColor="transparent"
            zIndex={9}
          />
        </>
      )}

      {/* POI markers */}
      {pois.map((poi) => {
        const isTriggered = triggeredPoiIds.has(poi.id);
        const isActive = activePOIId === poi.id;
        return (
          <Marker
            key={poi.id}
            coordinate={{ latitude: poi.location.lat, longitude: poi.location.lng }}
            title={poi.name}
            pinColor={isActive ? '#f59e0b' : isTriggered ? '#6b7280' : '#ef4444'}
            zIndex={isActive ? 5 : isTriggered ? 1 : 3}
          />
        );
      })}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});

const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0f172a' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#334155' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#475569' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0c2340' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#0f2d1a' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];
