'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export default function Home() {
  const [city, setCity] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      router.push(`/city/${encodeURIComponent(city.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">

        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">
            Real Estate Scraper
          </h1>
          <p className="text-gray-400 text-lg">
            Find new projects in your city instantly.
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-orange-600 rounded-xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex items-center bg-white rounded-xl shadow-2xl p-2">
            <Search className="ml-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter City (e.g. Hyderabad)"
              className="w-full bg-transparent border-none focus:ring-0 text-gray-800 placeholder-gray-400 font-medium h-12"
            />
            <button
              type="submit"
              className="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
              disabled={!city.trim()}
            >
              Search
            </button>
          </div>
        </form>

        <div className="flex gap-4 justify-center text-sm text-gray-500">
          <span>Try:</span>
          <button onClick={() => router.push('/city/Hyderabad')} className="hover:text-white underline decoration-dotted">Hyderabad</button>
          <button onClick={() => router.push('/city/Bangalore')} className="hover:text-white underline decoration-dotted">Bangalore</button>
          <button onClick={() => router.push('/city/Mumbai')} className="hover:text-white underline decoration-dotted">Mumbai</button>
        </div>

      </div>

      <div className="absolute bottom-8 text-gray-600 text-xs">
        Assignment Project • Mock Data • Next.js 15
      </div>
    </div>
  );
}
