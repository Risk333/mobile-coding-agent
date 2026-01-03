export interface Message {
    id: string;
    text: string;
    sender: 'user' | 'agent';
    timestamp: string;
    channelId?: string;
}

export interface Project {
    id: string; // Session ID
    name: string;
    status: 'active' | 'inactive';
    lastActive?: string;
    relayUrl: string;
    secretKey: string;
    icon?: string;
}

export type FileChange = { path: string, status: 'M' | 'A' | 'D' };

export interface Commit {
    msg: string;
    hash: string;
    author: string;
    files: FileChange[];
    date?: string; // Optional since mock data didn't have it but UI might want it
}
