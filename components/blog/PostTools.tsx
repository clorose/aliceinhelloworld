"use client";

import { useState } from "react";
import { toast } from "sonner";

/** Toolbar buttons beside the tags: larger body text for this page, copy the post's link */
export function PostTools() {
  const [large, setLarge] = useState(false);

  const toggleSize = () => {
    const next = !large;
    setLarge(next);
    document.querySelector(".blog-dossier")?.classList.toggle("is-large", next);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      toast.success("링크를 복사했어요");
    } catch {
      toast.error("링크를 복사하지 못했어요");
    }
  };

  return (
    <div className="blog-tools">
      <button type="button" onClick={toggleSize} aria-pressed={large} className="blog-tool">
        {large ? "글자 보통" : "글자 크게"}
      </button>
      <button type="button" onClick={copyLink} className="blog-tool">링크 복사</button>
    </div>
  );
}
