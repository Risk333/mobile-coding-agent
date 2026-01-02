import { FileNode } from '../types/ui';

export type FileChange = { path: string, status: 'M' | 'A' | 'D' };
export type Commit = { msg: string, hash: string, author: string, files: FileChange[] };

export interface ProjectData {
    FILES: FileNode[];
    CHANNELS: string[];
    COMMITS: Commit[];
}

// Project 1: Mobile Agent (MO)
export const DATA_MO: ProjectData = {
    FILES: [
        {
            name: 'src', isFolder: true, children: [
                { name: 'app.tsx', isFolder: false },
                { name: 'utils.ts', isFolder: false },
                {
                    name: 'components', isFolder: true, children: [
                        { name: 'Button.tsx', isFolder: false },
                        { name: 'Header.tsx', isFolder: false }
                    ]
                }
            ]
        },
        { name: 'package.json', isFolder: false },
        { name: 'README.md', isFolder: false },
    ],
    CHANNELS: ['general', 'dev-updates', 'random', 'mobile-dev'],
    COMMITS: [
        {
            msg: 'feat: add reanimated rail',
            hash: 'a1b2c3',
            author: 'Ravi',
            files: [
                { path: 'components/LeftRail.tsx', status: 'A' },
                { path: 'app/index.tsx', status: 'M' }
            ]
        },
        {
            msg: 'fix: navigation bugs',
            hash: 'd4e5f6',
            author: 'Ravi',
            files: [
                { path: 'app/_layout.tsx', status: 'M' }
            ]
        },
        {
            msg: 'chore: init project',
            hash: '7g8h9i',
            author: 'System',
            files: [
                { path: 'package.json', status: 'A' },
                { path: 'README.md', status: 'A' }
            ]
        },
    ]
};

// Project 2: Backend API (BA)
export const DATA_BA: ProjectData = {
    FILES: [
        {
            name: 'api', isFolder: true, children: [
                { name: 'routes.py', isFolder: false },
                { name: 'models.py', isFolder: false }
            ]
        },
        { name: 'requirements.txt', isFolder: false },
        { name: 'Dockerfile', isFolder: false },
        { name: '.env', isFolder: false },
    ],
    CHANNELS: ['backend-ops', 'api-design', 'alerts'],
    COMMITS: [
        {
            msg: 'fix: optimize db query',
            hash: '9k8j7h',
            author: 'Alice',
            files: [
                { path: 'api/routes.py', status: 'M' }
            ]
        },
        {
            msg: 'feat: add swagger docs',
            hash: '5f4e3d',
            author: 'Bob',
            files: [
                { path: 'swagger.yaml', status: 'A' }
            ]
        },
        {
            msg: 'chore: bump python version',
            hash: '1a2b3c',
            author: 'Alice',
            files: [
                { path: 'Dockerfile', status: 'M' }
            ]
        },
    ]
};

export const getProjectData = (projectId: string | null): ProjectData => {
    return projectId === '2' ? DATA_BA : DATA_MO;
};
