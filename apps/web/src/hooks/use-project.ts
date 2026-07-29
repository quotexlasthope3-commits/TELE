'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Project, Message } from '@/types';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/projects')
      .then(setProjects)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { projects, loading, refresh: () => api('/projects').then(setProjects) };
}

export function useProject(id: string) {
  const [project, setProject] = useState<Project | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api(`/projects/${id}`)
      .then((data) => {
        setProject(data);
        setMessages(data.messages || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  return { project, messages, loading, setMessages };
}
