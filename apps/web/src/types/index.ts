export interface Project {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  deployUrl: string | null;
  repoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { messages: number };
  deployments?: { status: string; url: string | null }[];
}

export interface Message {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  metadata?: any;
  createdAt: string;
}

export interface FileTree {
  [path: string]: string;
}
