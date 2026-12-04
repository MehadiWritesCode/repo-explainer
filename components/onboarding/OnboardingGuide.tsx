"use client";

// components/onboarding/OnboardingGuide.tsx
import { useMemo } from "react";
import { TocSidebar } from "@/components/onboarding/TocSidebar";
import { GuideHeader } from "@/components/onboarding/GuideHeader";
import { GuideContent } from "@/components/onboarding/GuideContent";
import { GuideFooter } from "@/components/onboarding/GuideFooter";
import { ChatButton } from "@/components/onboarding/ChatButton";
import { ChatDrawer } from "@/components/onboarding/ChatDrawer";
import { useGeneratedAt } from "@/hooks/onboarding/useGeneratedAt";
import { useCopyToClipboard } from "@/hooks/onboarding/useCopyToClipboard";
import { useTranslation } from "@/hooks/onboarding/useTranslation";
import { useGuideToc } from "@/hooks/onboarding/useGuideToc";
import { useRepoChat } from "@/hooks/onboarding/useRepoChat";
import { downloadTextFile } from "@/lib/onboarding/download";
import {
  normalizeHeadings,
  sanitizeForFilename,
} from "@/lib/onboarding/markdown";

interface OnboardingGuideProps {
  content: string;
  owner: string;
  repo: string;
  fileCount: number;
}

export function OnboardingGuide({
  content,
  owner,
  repo,
  fileCount,
}: OnboardingGuideProps) {
  const generatedAt = useGeneratedAt();
  const { copied, copy } = useCopyToClipboard();
  const translation = useTranslation(content);
  const chat = useRepoChat({ content, owner, repo });

  const normalized = useMemo(
    () => normalizeHeadings(translation.activeContent),
    [translation.activeContent],
  );
  const { toc, activeId, articleRef, jumpTo } = useGuideToc(normalized);

  const handleDownload = () => {
    const suffix = translation.language === "bn" ? "-bn" : "";
    downloadTextFile(
      `${sanitizeForFilename(owner)}-${sanitizeForFilename(repo)}-analysis${suffix}.md`,
      `# ${owner}/${repo}\n\n${normalized}`,
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
      <TocSidebar toc={toc} activeId={activeId} onJump={jumpTo} />

      <div className="min-w-0 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <GuideHeader
          owner={owner}
          repo={repo}
          fileCount={fileCount}
          language={translation.language}
          isTranslating={translation.isTranslating}
          translationError={translation.error}
          onEnglish={translation.showEnglish}
          onBangla={translation.translate}
          copied={copied}
          onCopy={() => copy(normalized)}
          onDownload={handleDownload}
          toc={toc}
          onJump={jumpTo}
        />
        <GuideContent
          markdown={normalized}
          language={translation.language}
          articleRef={articleRef}
        />
        <GuideFooter
          generatedAt={generatedAt}
          language={translation.language}
        />
      </div>

      <ChatButton
        hidden={chat.open}
        messageCount={chat.messages.length}
        onClick={() => chat.setOpen(true)}
      />
      <ChatDrawer chat={chat} owner={owner} repo={repo} />
    </div>
  );
}
