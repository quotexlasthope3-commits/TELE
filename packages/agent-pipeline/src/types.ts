export interface DataModel {
  name: string;
  fields: { name: string; type: string; required: boolean; relation?: string }[];
}

export interface PageSpec {
  name: string;
  route: string;
  description: string;
  components: string[];
}

export interface ProjectSpec {
  pages: PageSpec[];
  dataModels: DataModel[];
  authRequired: boolean;
  integrations: string[];
  rationale: string;
}

export interface FileEntry {
  path: string;
  content: string;
}

export interface ProjectState {
  projectId: string;
  spec: ProjectSpec;
  fileTree: Record<string, string>;
  chatHistory: { role: string; content: string }[];
  lastBuildLogs?: string;
  lastError?: string;
  checkpointId?: string;
}

export interface PipelineStageResult {
  success: boolean;
  state: ProjectState;
  messages: string[];
  error?: string;
}

export interface CheckpointData {
  id: string;
  projectId: string;
  label: string;
  spec: ProjectSpec;
  fileTree: Record<string, string>;
  createdAt: Date;
}
