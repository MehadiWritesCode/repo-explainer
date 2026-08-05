import { NextResponse } from "next/server";
import { parseGithubUrl } from "@/utils/parseGithubUrl";
import {
  getRepoMeta,
  getRepoTree,
  getMultipleFileContents,
} from "@/lib/github/fetchRepo";
import { filterRepoTree, pickPriorityFiles } from "@/lib/github/filterFiles";
import { buildRepoMap } from "@/lib/analysis/buildRepoMap";
import { generateArchitecture } from "@/lib/llm/generateArchitecture";
import { formatPriorityFiles } from "@/lib/llm/formatFiles";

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

    const priorityFilesContent = formatPriorityFiles(priorityFiles);
    const llmResult = await generateArchitecture(
      textOutline,
      priorityFilesContent,
    );

    return NextResponse.json({
      meta,
      totalFiles: filtered.length,
      repoMap: { tree, textOutline },
      architecture: llmResult.content,
      provider: llmResult.provider,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 },
    );
  }
}
