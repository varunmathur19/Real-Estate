import { MapPin, Building, IndianRupee } from 'lucide-react';
import { Project } from '@/store/useProjectStore';

interface ProjectCardProps {
    project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
    return (
        <div className="bg-white rounded-xl shadow-md p-4 mb-4 hover:shadow-lg transition-shadow border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-start">
                <h3 className="text-xl font-bold text-gray-800">{project.name}</h3>
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">New</span>
            </div>

            <div className="mt-3 space-y-2 text-gray-600">
                <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">{project.builder}</span>
                </div>

                <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{project.location}</span>
                </div>

                <div className="flex items-center gap-2 text-green-700 font-semibold">
                    <IndianRupee className="w-4 h-4" />
                    <span>{project.price}</span>
                </div>
            </div>

            <button className="w-full mt-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors cursor-pointer">
                View Details
            </button>
        </div>
    );
}
