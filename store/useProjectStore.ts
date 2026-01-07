import { create } from 'zustand';

export interface Project {
    id: number;
    name: string;
    location: string;
    price: string;
    builder: string;
    lat: number;
    lng: number;
}

interface ProjectStore {
    projects: Project[];
    loading: boolean;
    addProject: (project: Project) => void;
    setProjects: (projects: Project[]) => void;
    setLoading: (loading: boolean) => void;
    reset: () => void;
}

export const useProjectStore = create<ProjectStore>((set) => ({
    projects: [],
    loading: false,
    addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
    setProjects: (projects) => set({ projects }),
    setLoading: (loading) => set({ loading }),
    reset: () => set({ projects: [], loading: false }),
}));
