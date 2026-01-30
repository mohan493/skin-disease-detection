import React, { useState } from 'react';
import axios from 'axios';
import { MapPin, Navigation, Phone, Search, Loader2, Globe, Stethoscope } from 'lucide-react';

const Hospitals = () => {
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(false);
    const [location, setLocation] = useState(null);
    const [error, setError] = useState(null);
    const [manualCity, setManualCity] = useState('');
    const [searchMethod, setSearchMethod] = useState('gps'); // 'gps' or 'manual'

    const getLocation = () => {
        setLoading(true);
        setError(null);
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser. Try manual search.');
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                console.log('GPS Coordinates:', latitude, longitude);
                setLocation({ lat: latitude, lon: longitude });
                fetchHospitals(latitude, longitude);
            },
            (err) => {
                console.error('Geolocation error:', err);
                setError(`Location error: ${err.message}. Try using manual city search instead.`);
                setLoading(false);
                setSearchMethod('manual');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    const searchByCity = async () => {
        if (!manualCity.trim()) {
            setError('Please enter a city name');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Use backend endpoint for city search (handles geocoding server-side)
            const response = await axios.get(`/hospitals/search-city?city=${encodeURIComponent(manualCity)}`);

            if (response.data.error) {
                setError(response.data.error);
                setLoading(false);
                return;
            }

            const { lat, lon, hospitals } = response.data;
            console.log('City Coordinates:', lat, lon, 'Found:', hospitals?.length, 'hospitals');
            setLocation({ lat: parseFloat(lat), lon: parseFloat(lon) });
            setHospitals(hospitals || []);

            if (!hospitals || hospitals.length === 0) {
                setError('No medical facilities found in this area. Try searching for a nearby larger city.');
            }
        } catch (err) {
            console.error('Search error:', err);
            if (err.response?.data?.error) {
                setError(err.response.data.error);
            } else {
                setError('Failed to search. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchHospitals = async (lat, lon) => {
        try {
            const response = await axios.get(`/hospitals/nearby?lat=${lat}&lon=${lon}`);
            setHospitals(response.data);
            if (response.data.length === 0) {
                setError('No medical facilities found in this area. Try expanding your search.');
            }
        } catch (err) {
            console.error(err);
            setError('Failed to fetch nearby hospitals.');
        } finally {
            setLoading(false);
        }
    };

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
        const R = 6371;
        const dLat = deg2rad(lat2 - lat1);
        const dLon = deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return (R * c).toFixed(1);
    };

    const deg2rad = (deg) => deg * (Math.PI / 180);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Find Medical Help</h1>
                <p className="text-slate-600 mt-2">Locate dermatologists, clinics, and hospitals near you.</p>
            </div>

            {/* Search Options */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
                <div className="flex gap-4 mb-4">
                    <button
                        onClick={() => setSearchMethod('gps')}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${searchMethod === 'gps'
                            ? 'bg-primary-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                    >
                        <Navigation className="inline-block w-4 h-4 mr-2" />
                        Use GPS
                    </button>
                    <button
                        onClick={() => setSearchMethod('manual')}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${searchMethod === 'manual'
                            ? 'bg-primary-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                    >
                        <Globe className="inline-block w-4 h-4 mr-2" />
                        Enter City
                    </button>
                </div>

                {searchMethod === 'gps' ? (
                    <button
                        onClick={getLocation}
                        disabled={loading}
                        className="w-full btn-primary py-3 flex items-center justify-center"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin mr-2 h-5 w-5" />
                        ) : (
                            <Navigation className="mr-2 h-5 w-5" />
                        )}
                        {loading ? 'Searching...' : 'Find Near My Location'}
                    </button>
                ) : (
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={manualCity}
                            onChange={(e) => setManualCity(e.target.value)}
                            placeholder="Enter your city (e.g., Mumbai, Delhi, Hyderabad)"
                            className="flex-1 input-field"
                            onKeyDown={(e) => e.key === 'Enter' && searchByCity()}
                        />
                        <button
                            onClick={searchByCity}
                            disabled={loading}
                            className="btn-primary px-6 flex items-center"
                        >
                            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Search className="h-5 w-5" />}
                        </button>
                    </div>
                )}

                {location && (
                    <p className="text-xs text-slate-500 mt-3 text-center">
                        Searching near: {location.lat.toFixed(4)}°N, {location.lon.toFixed(4)}°E
                    </p>
                )}
            </div>

            {error && (
                <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-lg mb-6">
                    {error}
                </div>
            )}

            {!loading && hospitals.length === 0 && !error && (
                <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <Stethoscope className="h-8 w-8 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900">Ready to Search</h3>
                    <p className="text-slate-500 mt-2">Use GPS or enter your city to find medical facilities.</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hospitals.map((hospital, idx) => {
                    const dist = location ? calculateDistance(location.lat, location.lon, parseFloat(hospital.lat), parseFloat(hospital.lon)) : null;

                    return (
                        <div key={idx} className={`card hover:shadow-md transition-shadow ${hospital.is_dermatology ? 'ring-2 ring-primary-200 bg-primary-50/30' : ''}`}>
                            <div className="flex justify-between items-start mb-2">
                                <div className={`p-2 rounded-lg ${hospital.is_dermatology ? 'bg-primary-100 text-primary-600' : 'bg-blue-50 text-blue-600'}`}>
                                    {hospital.is_dermatology ? <Stethoscope size={20} /> : <MapPin size={20} />}
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    {hospital.is_dermatology && (
                                        <span className="text-xs font-semibold bg-primary-100 px-2 py-0.5 rounded-full text-primary-700">
                                            Dermatology
                                        </span>
                                    )}
                                    {dist && (
                                        <span className="text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded-full text-slate-600">
                                            {dist} km
                                        </span>
                                    )}
                                </div>
                            </div>

                            <h3 className="font-bold text-lg text-slate-900 mb-1 line-clamp-1">{hospital.name}</h3>
                            <p className="text-sm text-slate-500 mb-2 line-clamp-2 min-h-[40px]">{hospital.address}</p>
                            {hospital.type && hospital.type !== 'hospital' && hospital.type !== 'clinic' && (
                                <p className="text-xs text-slate-400 mb-3">Type: {hospital.type}</p>
                            )}

                            <div className="border-t border-slate-100 pt-4 mt-auto flex justify-between items-center">
                                {hospital.phone ? (
                                    <a href={`tel:${hospital.phone}`} className="flex items-center text-sm text-primary-600 hover:text-primary-700">
                                        <Phone size={14} className="mr-1" />
                                        Call
                                    </a>
                                ) : (
                                    <span className="text-xs text-slate-400">No phone listed</span>
                                )}
                                {hospital.website && (
                                    <a href={hospital.website} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                                        Website
                                    </a>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Hospitals;
