export type NavMode = 'FILES' | 'CHAT' | 'GIT' | 'PROJECT_DETAILS' | 'APP_DETAILS';

export interface Project {
    id: string;
    name: string;
    icon: string; // URL or placeholder for now
    status: 'online' | 'offline';
}

export type FileNode = {
    name: string;
    isFolder?: boolean;
    children?: FileNode[];
};
