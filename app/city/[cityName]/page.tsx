'use client';

import { use, useEffect, useState, useRef } from 'react';
import { useProjectStore, Project } from '@/store/useProjectStore';
import dynamic from 'next/dynamic';
import ProjectCard from '@/components/ProjectCard';
import { Loader2 } from 'lucide-react';

// Custom MapView import
const MapView = dynamic(() => import('@/components/MapView'), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-gray-400">Loading Map...</div>
});

export default function CityPage({ params }: { params: Promise<{ cityName: string }> }) {
    const { cityName } = use(params);
    const { projects, addProject, reset } = useProjectStore();
    const [status, setStatus] = useState<'idle' | 'loading' | 'streaming' | 'completed' | 'error'>('idle');
    const [message, setMessage] = useState<string>('');
    const initialized = useRef(false);

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        reset(); // Clear store
        setStatus('loading');

        const fetchStream = async () => {
            try {
                const response = await fetch(`/api/scrape?city=${cityName}`);

                if (!response.ok || !response.body) {
                    throw new Error("Failed to connect to stream");
                }

                const reader = response.body.getReader();
                const decoder = new TextDecoder();

                setStatus('streaming');

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value, { stream: true });
                    const lines = chunk.split('\n').filter(line => line.trim() !== '');

                    for (const line of lines) {
                        try {
                            const data = JSON.parse(line);

                            if (data.type === 'info') {
                                setMessage(data.message);
                            } else if (data.type === 'error') {
                                console.error("Stream error:", data.message);
                                setStatus('error');
                            } else if (data.id) {
                                // It's a project
                                addProject(data);
                            }
                        } catch (e) {
                            console.warn("Failed to parse chunk:", line, e);
                        }
                    }
                }
                setStatus('completed');
            } catch (error) {
                console.error("Stream failed", error);
                setStatus('error');
            }
        };

        fetchStream();

        // Cleanup mostly handles unmount, but stream cancellation is complex in useEffect
        // We rely on browser to close connection on navigation
    }, [cityName, reset, addProject]);

    // Derived state for UI
    const isLoading = status === 'loading';
    const isStreaming = status === 'streaming';
    const isError = status === 'error';

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center text-white font-bold shadow-sm">MB</div>
                        <h1 className="font-bold text-xl text-gray-800 tracking-tight">
                            Projects in <span className="text-red-600">{decodeURIComponent(cityName)}</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        {(isLoading || isStreaming) && (
                            <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 animate-in fade-in">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>{message || "Live Scraping..."}</span>
                            </div>
                        )}
                        {status === 'completed' && (
                            <div className="text-sm text-green-700 bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
                                Live Update Complete
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl mx-auto w-full p-4 grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-64px)] overflow-hidden">

                {/* Left Panel: Project List */}
                <div className="h-full flex flex-col">
                    <div className="mb-4 flex-shrink-0">
                        <div className="flex justify-between items-baseline">
                            <h2 className="text-lg font-bold text-gray-800">New Launches</h2>
                            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                {projects.length} Found
                            </span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 pb-20 custom-scrollbar space-y-4">
                        {isLoading && projects.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-40 gap-4 text-gray-400 animate-pulse">
                                <Loader2 className="w-8 h-8 animate-spin text-red-600" />
                                <p>Connecting to Real-time Feed...</p>
                            </div>
                        )}

                        {projects.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}

                        {isStreaming && (
                            <div className="p-4 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center text-gray-400">
                                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                <span className="text-sm">Finding more projects...</span>
                            </div>
                        )}

                        {projects.length === 0 && status === 'completed' && (
                            <div className="text-center py-10 text-gray-500">
                                No projects found for this city.
                            </div>
                        )}

                        {isError && projects.length === 0 && (
                            <div className="text-center py-10 text-red-500 bg-red-50 rounded-xl border border-red-100">
                                Failed to load projects. Please try again.
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel: Map */}
                <div className="h-full bg-gray-200 rounded-xl overflow-hidden shadow-inner hidden lg:block relative border border-gray-300">
                    <MapView projects={projects} />

                    {/* Map Overlay Stats */}
                    <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur px-4 py-3 rounded-lg shadow-lg text-xs font-medium z-[400] border border-gray-100 pointer-events-none transition-all duration-300">
                        <div className="uppercase tracking-wider text-gray-400 text-[10px] mb-1">Status</div>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                            <span className="text-gray-700 font-bold text-sm">
                                {isStreaming ? 'UPDATING LIVE' : 'VIEWING MAP'}
                            </span>
                        </div>
                    </div>
                </div>

            </main>
        </div>
    );
}
