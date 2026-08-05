import { NextResponse } from "next/server";
import { parseGithubUrl } from "@/utils/parseGithubUrl";
import {
  getRepoMeta,
  getRepoTree,
  getMultipleFileContents,
} from "@/lib/github/fetchRepo";
import { filterRepoTree, pickPriorityFiles } from "@/lib/github/filterFiles";
import { buildRepoMap } from "@/lib/analysis/buildRepoMap";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    const parsed = parseGithubUrl(url);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid GitHub URL" },
        { status: 400 },
      );
    }

    const meta = await getRepoMeta(parsed.owner, parsed.repo);
    const treeResponse = await getRepoTree(meta);

    const filtered = filterRepoTree(treeResponse.tree);
    const priorityPaths = pickPriorityFiles(filtered);
    const priorityFiles = await getMultipleFileContents(meta, priorityPaths);

    const filePaths = filtered.map((f) => f.path);
    const { tree, textOutline } = buildRepoMap(filePaths);

    return NextResponse.json({
      meta,
      totalFiles: filtered.length,
      repoMap: {
        tree,
        textOutline,
      },
      priorityFiles,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 },
    );
  }
}
