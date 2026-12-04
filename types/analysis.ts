export type ContextLevel = "readme" | "files" | "structure";

export interface AnalysisResult {
  meta: {
    owner: string;
    repo: string;
    defaultBranch: string;
  };
  totalFiles: number;
  architecture: string;
  provider: string;
  model?: string;
  contextLevel?: ContextLevel;
  stale?: boolean;
  repoMap: {
    textOutline: string;
  };
}
