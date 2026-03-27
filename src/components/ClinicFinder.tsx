import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Phone, Search, Navigation, Star, ExternalLink, Crosshair, AlertCircle, Info } from 'lucide-react';

declare global {
  interface Window {
    google: any;
  }
}

// Mock data for fallback
const MOCK_CLINICS = [
  {
    place_id: 'mock_1',
    name: 'PetVet Kengeri',
    vicinity: 'Kengeri Satellite Town, Bengaluru',
    rating: 4.8,
    user_ratings_total: 156,
    geometry: { location: { lat: 12.9176, lng: 77.4837 } },
    distance: '1.2 km'
  },
  {
    place_id: 'mock_2',
    name: 'Animal Care Center',
    vicinity: 'Mysore Road, Kengeri',
    rating: 4.5,
    user_ratings_total: 89,
    geometry: { location: { lat: 12.9088, lng: 77.4912 } },
    distance: '2.5 km'
  },
  {
    place_id: 'mock_3',
    name: 'Happy Paws Clinic',
    vicinity: 'Ullal Main Road, Bengaluru',
    rating: 4.2,
    user_ratings_total: 42,
    geometry: { location: { lat: 12.9250, lng: 77.4950 } },
    distance: '3.8 km'
  }
];

export default function ClinicFinder() {
  const [search, setSearch] = useState('');
  const [clinics, setClinics] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMap = useRef<any>(null);
  const placesService = useRef<any>(null);
  const geocoder = useRef<any>(null);
  const markers = useRef<any[]>([]);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      setApiKeyMissing(true);
      setIsDemoMode(true);
      setClinics(MOCK_CLINICS);
      return;
    }

    const loadGoogleMaps = () => {
      if (window.google) {
        initMap();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        initMap();
      };
      script.onerror = () => {
        console.error('Failed to load Google Maps script');
        setIsDemoMode(true);
        setClinics(MOCK_CLINICS);
      };
      document.head.appendChild(script);
    };

    const initMap = () => {
      if (!window.google || !mapRef.current) return;

      const defaultCenter = { lat: 12.9176, lng: 77.4837 }; // Kengeri area
      googleMap.current = new window.google.maps.Map(mapRef.current, {
        zoom: 13,
        center: defaultCenter,
        disableDefaultUI: true,
        zoomControl: true,
        styles: [
          { featureType: 'all', elementType: 'geometry', stylers: [{ color: '#1a1a1a' }] },
          { featureType: 'all', elementType: 'labels.text.stroke', stylers: [{ visibility: 'off' }] },
          { featureType: 'all', elementType: 'labels.text.fill', stylers: [{ color: '#ffffff' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#000000' }] },
          { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#333333' }] },
          { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#222222' }] }
        ]
      });

      geocoder.current = new window.google.maps.Geocoder();
      placesService.current = new window.google.maps.places.PlacesService(googleMap.current);
      setIsMapLoaded(true);
    };

    loadGoogleMaps();
  }, []);

  const clearMarkers = () => {
    markers.current.forEach(m => m.setMap(null));
    markers.current = [];
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    if (!window.google?.maps?.geometry) return null;
    const p1 = new window.google.maps.LatLng(lat1, lng1);
    const p2 = new window.google.maps.LatLng(lat2, lng2);
    const dist = window.google.maps.geometry.spherical.computeDistanceBetween(p1, p2);
    return (dist / 1000).toFixed(1) + ' km';
  };

  const searchClinics = async (queryOverride?: string) => {
    const queryStr = queryOverride || search;
    if (!queryStr) return;

    if (isDemoMode) {
      setLoading(true);
      setTimeout(() => {
        setClinics(MOCK_CLINICS);
        setLoading(false);
      }, 800);
      return;
    }

    if (!geocoder.current) return;

    setLoading(true);
    geocoder.current.geocode({ address: queryStr + ', Bengaluru, Karnataka, India' }, (results: any, status: any) => {
      if (status === 'OK') {
        const location = results[0].geometry.location;
        googleMap.current.setCenter(location);
        googleMap.current.setZoom(14);

        const request = {
          location: location,
          radius: 5000,
          type: ['veterinary_care'],
          keyword: 'animal hospital pet clinic'
        };

        placesService.current.nearbySearch(request, (results: any, status: any) => {
          setLoading(false);
          if (status === window.google.maps.places.PlacesServiceStatus.OK) {
            const enrichedResults = results.map((place: any) => ({
              ...place,
              distance: calculateDistance(
                location.lat(), 
                location.lng(), 
                place.geometry.location.lat(), 
                place.geometry.location.lng()
              )
            }));
            
            setClinics(enrichedResults);
            clearMarkers();
            enrichedResults.forEach((place: any) => {
              const marker = new window.google.maps.Marker({
                position: place.geometry.location,
                map: googleMap.current,
                title: place.name,
                icon: {
                  path: window.google.maps.SymbolPath.CIRCLE,
                  fillColor: '#00D4FF',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 8
                }
              });

              const infoWindow = new window.google.maps.InfoWindow({
                content: `
                  <div style="color: black; padding: 8px;">
                    <h4 style="font-weight: bold;">${place.name}</h4>
                    <p style="font-size: 12px;">${place.vicinity}</p>
                    <p style="font-size: 12px; color: #00D4FF;">Distance: ${place.distance || 'N/A'}</p>
                  </div>
                `
              });

              marker.addListener('click', () => {
                infoWindow.open(googleMap.current, marker);
              });

              markers.current.push(marker);
            });
          }
        });
      } else {
        setLoading(false);
        alert('Location not found! Try "Kengeri" or "Yeshwanthpur"');
      }
    });
  };

  const getCurrentLocation = () => {
    if (isDemoMode) {
      alert('Geolocation is disabled in Demo Mode.');
      return;
    }

    if (navigator.geolocation && placesService.current) {
      navigator.geolocation.getCurrentPosition((position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        googleMap.current.setCenter(pos);
        googleMap.current.setZoom(15);
        setSearch('My Location');
        
        const request = {
          location: pos,
          radius: 5000,
          type: ['veterinary_care'],
          keyword: 'animal hospital pet clinic'
        };

        setLoading(true);
        placesService.current.nearbySearch(request, (results: any, status: any) => {
          setLoading(false);
          if (status === window.google.maps.places.PlacesServiceStatus.OK) {
            const enrichedResults = results.map((place: any) => ({
              ...place,
              distance: calculateDistance(
                pos.lat, 
                pos.lng, 
                place.geometry.location.lat(), 
                place.geometry.location.lng()
              )
            }));
            setClinics(enrichedResults);
            clearMarkers();
            enrichedResults.forEach((place: any) => {
              const marker = new window.google.maps.Marker({
                position: place.geometry.location,
                map: googleMap.current,
                title: place.name,
                icon: {
                  path: window.google.maps.SymbolPath.CIRCLE,
                  fillColor: '#00D4FF',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 8
                }
              });
              markers.current.push(marker);
            });
          }
        });
      });
    }
  };

  const openDirections = (placeId: string, name: string) => {
    if (isDemoMode) {
      window.open(`https://www.google.com/maps/search/${encodeURIComponent(name)}`, '_blank');
      return;
    }
    const url = `https://www.google.com/maps/dir/?api=1&destination_place_id=${placeId}&travelmode=driving`;
    window.open(url, '_blank');
  };

  return (
    <section className="px-6 py-20 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-electric-blue font-black uppercase tracking-widest text-xs">
              <Crosshair size={14} />
              <span>Live Clinic Finder</span>
            </div>
            <h2 className="text-5xl font-black tracking-tighter text-[var(--text-primary)]">
              Find <span className="text-electric-blue">Help</span> Now
            </h2>
            <p className="text-[var(--text-secondary)] max-w-md leading-relaxed">
              Enter location like <span className="text-white font-bold">"Kengeri"</span> – see map + details instantly.
            </p>
          </div>

          {isDemoMode && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-electric-blue/10 border border-electric-blue/30 text-electric-blue">
              <Info size={20} />
              <p className="text-xs font-bold">
                <span className="uppercase">Demo Mode Active:</span> Showing mock data. Configure Google Maps API Key for live results.
              </p>
            </div>
          )}

          <div className="flex gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-electric-blue transition-colors" size={20} />
              <input
                type="text"
                placeholder="Enter city or area e.g., Kengeri..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchClinics()}
                className="w-full bg-[var(--glass-bg)] border border-[var(--border-color)] rounded-2xl pl-14 pr-6 py-4 focus:outline-none focus:border-electric-blue focus:ring-4 focus:ring-electric-blue/20 transition-all text-lg font-bold text-[var(--text-primary)] neon-glow-blue-sm"
              />
            </div>
            <button
              onClick={() => searchClinics()}
              disabled={loading || (!isMapLoaded && !isDemoMode)}
              className="px-8 py-4 rounded-2xl bg-electric-blue text-black font-black hover:scale-105 transition-all neon-glow-blue disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {clinics.map((clinic) => (
                <motion.div
                  key={clinic.place_id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="glass-card p-6 border-[var(--border-color)] hover:border-electric-blue/50 transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-black group-hover:text-electric-blue transition-colors text-[var(--text-primary)]">{clinic.name}</h3>
                        {clinic.distance && (
                          <span className="px-2 py-0.5 rounded-full bg-electric-blue/10 border border-electric-blue/30 text-[10px] font-black text-electric-blue uppercase">
                            {clinic.distance}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 font-bold">
                        <MapPin size={14} className="text-electric-blue" />
                        <span>{clinic.vicinity}</span>
                      </div>
                      {clinic.rating && (
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star size={14} fill="currentColor" />
                          <span className="text-xs font-black">{clinic.rating} ({clinic.user_ratings_total} reviews)</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <button 
                      onClick={() => openDirections(clinic.place_id, clinic.name)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-electric-blue text-black font-black text-sm hover:scale-105 transition-all neon-glow-blue"
                    >
                      <Navigation size={16} />
                      <span>Get Directions</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {clinics.length === 0 && !loading && (
              <div className="text-center py-12 glass-card border-dashed border-[var(--border-color)]">
                <p className="text-[var(--text-secondary)] font-bold">Search for a location to see nearby clinics.</p>
              </div>
            )}
          </div>
        </div>

        <div className="relative h-[600px] rounded-[32px] overflow-hidden border border-[var(--border-color)] neon-glow-blue">
          {!isMapLoaded && !isDemoMode && (
            <div className="absolute inset-0 bg-[var(--bg-secondary)] flex flex-col items-center justify-center text-center p-12 space-y-6">
              <div className="w-20 h-20 rounded-full bg-electric-blue/10 flex items-center justify-center text-electric-blue border border-electric-blue/50 animate-pulse">
                <MapPin size={40} />
              </div>
              <h3 className="text-3xl font-black text-[var(--text-primary)]">Loading Map...</h3>
            </div>
          )}
          
          {isDemoMode && (
            <div className="absolute inset-0 bg-true-black/80 flex flex-col items-center justify-center text-center p-12 space-y-6 z-10">
              <div className="w-20 h-20 rounded-full bg-electric-blue/10 flex items-center justify-center text-electric-blue border border-electric-blue/50">
                <AlertCircle size={40} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-[var(--text-primary)]">Live Map Disabled</h3>
                <p className="text-sm text-gray-500 max-w-xs mx-auto">
                  Configure <code className="text-white bg-white/10 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> in secrets to enable the interactive map.
                </p>
              </div>
            </div>
          )}

          <div ref={mapRef} className="w-full h-full" />
          
          {isMapLoaded && !isDemoMode && (
            <button 
              onClick={getCurrentLocation}
              className="absolute top-6 right-6 p-4 rounded-2xl bg-neon-green text-black hover:scale-110 transition-all shadow-xl z-10"
              title="My Location"
            >
              <Crosshair size={24} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
