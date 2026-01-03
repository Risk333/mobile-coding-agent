import { FileNode } from '../types/ui';

export type FileChange = { path: string, status: 'M' | 'A' | 'D' };
export type Commit = { msg: string, hash: string, author: string, files: FileChange[] };

export interface ProjectData {
    FILES: FileNode[];
    CHANNELS: string[];
    COMMITS: Commit[];
}

// --- Helpers & Types ---

type RawNode = { name: string, isFolder: boolean, children?: RawNode[] };

const generateMockFiles = (count: number) => {
    return Array.from({ length: count }).map((_, i) => ({
        name: `Component${i + 1}.tsx`,
        isFolder: false
    }));
};

const hydrateNodes = (nodes: RawNode[], parentPath: string = ''): FileNode[] => {
    return nodes.map(node => {
        const path = parentPath ? `${parentPath}/${node.name}` : node.name;
        return {
            name: node.name,
            path: path,
            type: node.isFolder ? 'dir' : 'file',
            children: node.children ? hydrateNodes(node.children, path) : undefined
        };
    });
};

// --- Project 1: Mobile Agent (MO) ---

const RAW_MO: RawNode[] = [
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
];

export const DATA_MO: ProjectData = {
    FILES: hydrateNodes(RAW_MO),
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

// --- Project 2: Backend API (BA) ---

const RAW_BA: RawNode[] = [
    {
        name: 'api', isFolder: true, children: [
            { name: 'routes.py', isFolder: false },
            { name: 'models.py', isFolder: false }
        ]
    },
    { name: 'requirements.txt', isFolder: false },
    { name: 'Dockerfile', isFolder: false },
    { name: '.env', isFolder: false },
];

export const DATA_BA: ProjectData = {
    FILES: hydrateNodes(RAW_BA),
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

// --- Project 3: Local Offline (LO) - For UI/UX Testing ---

const RAW_LO: RawNode[] = [
    {
        name: 'src', isFolder: true, children: [
            {
                name: 'components', isFolder: true, children: [
                    { name: 'Button.tsx', isFolder: false },
                    { name: 'Card.tsx', isFolder: false },
                    ...generateMockFiles(50) // 50 Mock files to test scrolling
                ]
            },
            {
                name: 'screens', isFolder: true, children: [
                    { name: 'Home.tsx', isFolder: false },
                    { name: 'Settings.tsx', isFolder: false },
                    { name: 'Profile.tsx', isFolder: false },
                    { name: 'Details.tsx', isFolder: false },
                    { name: 'Login.tsx', isFolder: false },
                    { name: 'Register.tsx', isFolder: false }
                ]
            }
        ]
    },
    { name: 'README.md', isFolder: false },
    { name: '.gitignore', isFolder: false },
    { name: 'package.json', isFolder: false },
    { name: 'tsconfig.json', isFolder: false },
];

export const DATA_LO: ProjectData = {
    FILES: hydrateNodes(RAW_LO),
    CHANNELS: ['general', 'design-system', 'random', 'frontend', 'backend', 'qa', 'releases'],
    COMMITS: [
        {
            msg: 'feat: implement mock data service',
            hash: 'lo1234',
            author: 'Developer',
            files: [
                { path: 'src/components/ListView.tsx', status: 'A' },
                { path: 'src/App.tsx', status: 'M' }
            ]
        },
        ...Array.from({ length: 20 }).map((_, i) => ({
            msg: `fix: bug fix number ${i + 1}`,
            hash: `hash${i}`,
            author: i % 2 === 0 ? 'Alice' : 'Bob',
            files: [{ path: `src/components/Component${i}.tsx`, status: 'M' as const }]
        })),
        {
            msg: 'chore: initial commit',
            hash: 'lo9012',
            author: 'System',
            files: [
                { path: '.gitignore', status: 'A' }
            ]
        }
    ]
};

export const getProjectData = (projectId: string | null): ProjectData => {
    switch (projectId) {
        case '2': return DATA_BA;
        case 'LO': return DATA_LO;
        default: return DATA_MO;
    }
};

// --- Mock Request Handling ---

const findNode = (nodes: FileNode[], path: string): FileNode | null => {
    if (path === '.' || path === '') return { name: 'root', path: '.', type: 'dir', children: nodes };

    // Simple search (Assuming path matches cached paths or we just search by name hierarchy?)
    // Our paths are full string paths "src/components".
    // We can just flatten the tree using the path property since our hydration sets it.

    // Flat search for simplicity in mock
    let found: FileNode | null = null;
    const traverse = (list: FileNode[]) => {
        for (const node of list) {
            if (node.path === path) {
                found = node;
                return;
            }
            if (node.children) traverse(node.children);
        }
    };
    traverse(nodes);
    return found;
};

export const handleMockRequest = (type: string, payload: any): any => {
    const data = DATA_LO; // Always use LO for mock requests for now

    switch (type) {
        case 'FS_LS':
            const dirPath = payload.path || '.';
            if (dirPath === '.' || dirPath === '') {
                return { type: 'FS_RES', payload: { path: '.', items: data.FILES } };
            }
            const node = findNode(data.FILES, dirPath);
            if (node && node.children) {
                return { type: 'FS_RES', payload: { path: dirPath, items: node.children } };
            }
            return { type: 'FS_RES', payload: { path: dirPath, items: [], error: 'Directory not found' } };

        case 'FS_READ':
            const filePath = payload.path;
            const fileNode = findNode(data.FILES, filePath);
            if (fileNode && fileNode.type === 'file') {
                // Return mock content
                const content = `// Mock content for ${filePath}\n// This is served from MockDataService (Offline)\n\nimport React from 'react';\nimport { View, Text } from 'react-native';\n\nexport default function MockComponent() {\n  return (\n    <View>\n      <Text>Hello from ${filePath}</Text>\n    </View>\n  );\n}`;
                return { type: 'FS_READ_RES', payload: { path: filePath, content } };
            }
            return { type: 'FS_READ_RES', payload: { path: filePath, error: 'File not found' } };

        case 'GIT_LOG':
            return { type: 'GIT_RES', payload: { commits: data.COMMITS } };

        case 'GIT_DIFF':
            const { path, commit } = payload;
            return {
                type: 'GIT_DIFF_RES',
                payload: {
                    path,
                    commit,
                    oldCode: `// Old Content for ${path} at ${commit}~1\nconst x = 1;`,
                    newCode: `// New Content for ${path} at ${commit}\nconst x = 2;\n// Changed value`
                }
            };

        default:
            return null;
    }
};
