"use client";

import Giscus from "@giscus/react";
import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/useClientValue";

// giscus: comments live in this repo's GitHub Discussions (Announcements, so only giscus opens threads).
// One thread per post, matched by the page path. Each blog theme has its own giscus theme file in public/giscus.

export function PostComments({ themeBase }: { themeBase: string }) {
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();
  if (!mounted) return null;
  const name = resolvedTheme === "light" || resolvedTheme === "dark" ? resolvedTheme : "sepia";
  const theme = `${themeBase}/${name}.css`;

  return (
    <section aria-label="댓글" className="blog-comments">
      <Giscus
        repo="clorose/aliceinhelloworld"
        repoId="R_kgDOL-iaDw"
        category="Announcements"
        categoryId="DIC_kwDOL-iaD84DM2Oh"
        mapping="pathname"
        strict="1"
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme={theme}
        lang="ko"
        loading="lazy"
      />
    </section>
  );
}
