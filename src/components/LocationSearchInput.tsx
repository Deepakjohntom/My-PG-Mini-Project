import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2, X, SlidersHorizontal } from 'lucide-react';

interface LocationResult {
  display_name: string;
  lat: string;
  lon: string;
  place_id: number;
}

interface LocationSearchInputProps {
  value: string;
  onChange: (value: string, coords?: { lat: number; lng: number }) => void;
  placeholder?: string;
  className?: string;
  onFilterClick?: () => void;
}

export default function LocationSearchInput({
  value,
  onChange,
  placeholder = "Enter address or location",
  className = "",
  onFilterClick,
}: LocationSearchInputProps) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<LocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Sync external value changes
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search with Nominatim (OpenStreetMap)
  const searchLocation = async (searchQuery: string) => {
    if (searchQuery.length < 3) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`,
        {
          headers: {
            'Accept-Language': 'en',
          },
        }
      );
      const data: LocationResult[] = await response.json();
      setResults(data);
      setShowResults(true);
    } catch (error) {
      console.error('Location search error:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setQuery(newValue);
    onChange(newValue);

    // Debounce search
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      searchLocation(newValue);
    }, 300);
  };

  const handleSelectResult = (result: LocationResult) => {
    const coords = { lat: parseFloat(result.lat), lng: parseFloat(result.lon) };
    setQuery(result.display_name);
    onChange(result.display_name, coords);
    setShowResults(false);
    setResults([]);
  };

  const handleClear = () => {
    setQuery('');
    onChange('');
    setResults([]);
    setShowResults(false);
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => results.length > 0 && setShowResults(true)}
          placeholder={placeholder}
          className={`input-premium pl-10 ${onFilterClick ? 'pr-20' : 'pr-10'}`}
        />
        {isSearching && (
          <Loader2 className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground animate-spin ${onFilterClick ? 'right-12' : 'right-3'}`} />
        )}
        {!isSearching && query && (
          <button
            type="button"
            onClick={handleClear}
            className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground hover:text-foreground transition-colors ${onFilterClick ? 'right-12' : 'right-3'}`}
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Filter Button */}
        {onFilterClick && (
          <button
            type="button"
            onClick={onFilterClick}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-secondary hover:bg-muted rounded-lg transition-colors border border-border"
          >
            <SlidersHorizontal className="w-4 h-4 text-foreground" />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {showResults && results.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-card border border-border rounded-xl shadow-xl overflow-hidden">
          {results.map((result) => (
            <button
              key={result.place_id}
              type="button"
              onClick={() => handleSelectResult(result)}
              className="w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors flex items-start gap-3 border-b border-border last:border-b-0"
            >
              <MapPin className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
              <span className="text-sm line-clamp-2">{result.display_name}</span>
            </button>
          ))}
        </div>
      )}

      {/* No results message */}
      {showResults && results.length === 0 && query.length >= 3 && !isSearching && (
        <div className="absolute z-50 w-full mt-2 bg-card border border-border rounded-xl shadow-xl p-4 text-center text-muted-foreground text-sm">
          No locations found
        </div>
      )}
    </div>
  );
}
