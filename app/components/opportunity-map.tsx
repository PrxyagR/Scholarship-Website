'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Map as LeafletMap, Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getOpportunityCoordinates, type Opportunity } from '../data/opportunities';

const OPEN_STREET_MAP_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

function createPopupContent(opportunity: Opportunity) {
  const popupContent = document.createElement('div');
  popupContent.className = 'opportunity-map-popup';

  const typeBadge = document.createElement('span');
  typeBadge.className = 'card-type-badge';
  typeBadge.style.fontSize = '10px';
  typeBadge.style.padding = '1px 6px';
  typeBadge.style.width = 'fit-content';
  typeBadge.textContent = opportunity.type;
  popupContent.appendChild(typeBadge);

  const title = document.createElement('strong');
  title.textContent = opportunity.title;
  popupContent.appendChild(title);

  const provider = document.createElement('span');
  provider.textContent = opportunity.provider;
  popupContent.appendChild(provider);

  const deadline = document.createElement('small');
  deadline.style.color = 'var(--ink-muted)';
  deadline.textContent = `Deadline: ${opportunity.deadline.label}`;
  popupContent.appendChild(deadline);

  const link = document.createElement('a');
  link.href = `/opportunities/${opportunity.id}`;
  link.textContent = 'View details →';
  popupContent.appendChild(link);

  return popupContent;
}

export function OpportunityMap({ opportunities, onShowList }: {
  opportunities: Opportunity[];
  onShowList: () => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<Marker[]>([]);
  const [mapError, setMapError] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const mappableOpportunities = useMemo(
    () =>
      opportunities.flatMap((opportunity) => {
        const coordinates = getOpportunityCoordinates(opportunity);
        return coordinates ? [{ opportunity, coordinates }] : [];
      }),
    [opportunities],
  );
  const locations = useMemo(() => {
    const groups = new Map<string, typeof mappableOpportunities>();
    for (const item of mappableOpportunities) {
      const key = `${item.coordinates.lat},${item.coordinates.lng}`;
      const group = groups.get(key) ?? [];
      group.push(item);
      groups.set(key, group);
    }
    return [...groups.values()];
  }, [mappableOpportunities]);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || !locations.length) return;

    let cancelled = false;
    let map: LeafletMap | null = null;
    setMapError(false);
    setMapReady(false);

    import('leaflet')
      .then((leafletModule) => {
        if (cancelled || !container) return;

        const Leaflet = leafletModule.default ?? leafletModule;
        map = Leaflet.map(container, {
          zoomControl: false,
          attributionControl: false,
          scrollWheelZoom: false,
          preferCanvas: true,
        }).setView([56, -96], 3.1);

        setMapReady(true);
        Leaflet.control.zoom({ position: 'topright' }).addTo(map);
        Leaflet.control
          .attribution({ prefix: false, position: 'bottomright' })
          .addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>')
          .addTo(map);

        const tileLayer = Leaflet.tileLayer(OPEN_STREET_MAP_TILE_URL, {
          maxZoom: 19,
          tileSize: 256,
          crossOrigin: true,
        }).addTo(map);

        tileLayer.on('load', () => setMapError(!container.querySelector('.leaflet-tile-loaded')));

        markerRefs.current = locations.map((group) => {
          const { opportunity, coordinates } = group[0];
          const popup = document.createElement('div');
          popup.className = 'opportunity-map-popup-list';
          for (const item of group) popup.appendChild(createPopupContent(item.opportunity));
          const marker = Leaflet.marker([coordinates.lat, coordinates.lng], {
            icon: Leaflet.divIcon({
              className: 'opportunity-map-marker',
              html: '<span aria-hidden="true"></span>',
              iconSize: [20, 20],
              iconAnchor: [10, 20],
              popupAnchor: [0, -18],
            }),
            title: group.length > 1 ? `${group.length} opportunities at this location` : opportunity.title,
            alt: group.length > 1 ? `${group.length} opportunities at this location` : opportunity.title,
          });
          marker
            .bindPopup(popup, { offset: [0, -6], maxHeight: 260 })
            .addTo(map as LeafletMap);
          marker.getElement()?.setAttribute('aria-label', marker.options.title ?? opportunity.title);

          return marker;
        });

        if (locations.length === 1) {
          const { lat, lng } = locations[0][0].coordinates;
          map.setView([lat, lng], 6);
        } else {
          const bounds = Leaflet.latLngBounds(
            locations.map(([{ coordinates }]) => [coordinates.lat, coordinates.lng] as [number, number]),
          );
          map.fitBounds(bounds, { padding: [28, 28], maxZoom: 6 });
        }

        window.requestAnimationFrame(() => map?.invalidateSize());
      })
      .catch(() => {
        if (!cancelled) setMapError(true);
      });

    return () => {
      cancelled = true;
      markerRefs.current.forEach((marker) => marker.remove());
      markerRefs.current = [];
      map?.remove();
      setMapReady(false);
    };
  }, [locations]);

  if (!locations.length) {
    return (
      <div className="empty-directory-box">
        <h3>No mapped locations match these filters</h3>
        <p>Browse the list to see all matching opportunities, including virtual and regional programs.</p>
        <button className="secondary-button" type="button" onClick={onShowList}>Back to list</button>
      </div>
    );
  }

  return (
    <div className="opportunity-map-shell">
      <div
        ref={mapContainerRef}
        className="opportunity-map"
        aria-label="Opportunity locations map"
        aria-busy={!mapError && !mapReady}
      />
      {!mapError && !mapReady ? (
        <div className="opportunity-map-empty" role="status">Loading map…</div>
      ) : null}
      {mapError ? (
        <div className="opportunity-map-error" role="status">
          <strong>The map could not load</strong>
          <button className="secondary-button" type="button" onClick={onShowList}>Browse matching opportunities</button>
        </div>
      ) : null}
      <div className="opportunity-map-note">
        <span>{mappableOpportunities.length} of {opportunities.length} listings mapped</span>
        <span>Online and multi-location listings remain in the list view.</span>
      </div>
    </div>
  );
}
