export interface Message {
    id: string;
    text: string;
    sender: 'user' | 'agent';
    timestamp: string;
    // potentially status: 'sending' | 'sent' | 'error'
}

export interface Project {
    id: string; // This will be the Session ID
    name: string;
    status: 'active' | 'inactive';
    lastActive?: string;

    // Connection Details
    relayUrl: string;
    secretKey: string;
}
