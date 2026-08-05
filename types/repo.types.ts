export type GithubTreeItem = {
  path: string;
  mode: string;
  type: "blob" | "tree";
  sha: string;
  size?: number;
  url: string;
};

export type GithubTreeResponse = {
  sha: string;
  url: string;
  tree: GithubTreeItem[];
  truncated: boolean;
};

export type RepoFile = {
  path: string;
  content: string;
  size: number;
};

export type RepoMeta = {
  owner: string;
  repo: string;
  defaultBranch: string;
};

export type RepoMapEntry = {
  path: string;
  type: "file" | "folder";
  purpose?: string;
};
