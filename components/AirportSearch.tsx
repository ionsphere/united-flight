'use client';

import { useState, useRef, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { searchAirports, AirportData } from '@/lib/airports';

interface AirportSearchProps {
  label: string;
  value: string;
  onChange: (code: string, airport: AirportData | null) => void;
  placeholder?: string;
  className?: string;
}

export default function AirportSearch({ label, value, onChange, placeholder, className }: AirportSearchProps) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<AirportData[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<AirportData | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length >= 2 && !selected) {
      const found = searchAirports(query);
      setResults(found);
      setOpen(found.length > 0);
    } else {
      setResults([]);
      setOpen(false);
    }
  }, [query, selected]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (airport: AirportData) => {
    setSelected(airport);
    setQuery(`${airport.code} - ${airport.city}`);
    setOpen(false);
    onChange(airport.code, airport);
  };

  const handleClear = () => {
    setSelected(null);
    setQuery('');
    onChange('', null);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <label className="block text-sm font-semibold text-slate-300 mb-1.5">{label}</label>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setSelected(null);
          }}
          onFocus={() => {
            if (results.length > 0) setOpen(true);
          }}
          placeholder={placeholder || 'City or airport code'}
          className="w-full bg-slate-800 border border-slate-600 text-white rounded-xl pl-10 pr-10 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition placeholder-slate-500"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-full bg-slate-800 border border-slate-600 rounded-xl shadow-2xl overflow-hidden">
          {results.map(airport => (
            <button
              key={airport.code}
              onClick={() => handleSelect(airport)}
              className="w-full text-left px-4 py-3 hover:bg-slate-700 transition flex items-center gap-3 border-b border-slate-700/50 last:border-0"
            >
              <div className="w-12 text-center">
                <span className="text-blue-400 font-bold text-sm">{airport.code}</span>
              </div>
              <div>
                <div className="text-white text-sm font-medium">{airport.city}</div>
                <div className="text-slate-400 text-xs">{airport.name} · {airport.country}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
