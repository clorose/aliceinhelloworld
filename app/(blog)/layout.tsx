import { BlogShell } from "@/components/blog/BlogShell";

// Blog UI (/, /category, /post) — fonts, header and styles live in BlogShell
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <BlogShell>{children}</BlogShell>;
}
