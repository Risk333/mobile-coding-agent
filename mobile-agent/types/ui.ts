export type NavMode = 'FILES' | 'CHAT' | 'GIT' | 'PROJECT_DETAILS' | 'APP_DETAILS';

export type FileNode = {
    name: string;
    path: string;
    type: 'dir' | 'file';
    children?: FileNode[];
};
