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
