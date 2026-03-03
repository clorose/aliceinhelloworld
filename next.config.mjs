import createMDX from '@next/mdx';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypePrettyCode from 'rehype-pretty-code';
import bundleAnalyzer from '@next/bundle-analyzer';
import remarkStatRow from './lib/remark-stat-row.mjs';
import remarkFigure from './lib/remark-figure.mjs';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const dev = process.env.NODE_ENV !== 'production';

// Only our own scripts, styles, fonts and requests; comments are the giscus iframe. 'unsafe-inline' scripts: Next.js
// and next-themes write inline scripts, and nonces would make every page dynamic. Dev adds eval and the HMR socket.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  'frame-src https://giscus.app',
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      // giscus loads our sepia theme from its own origin, so the file needs a CORS header
      { source: '/giscus/:path*', headers: [{ key: 'Access-Control-Allow-Origin', value: 'https://giscus.app' }] },
    ];
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      remarkFrontmatter,
      remarkMdxFrontmatter,
      remarkGfm,
      remarkStatRow,
      remarkFigure,
    ],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'wrap',
          properties: {
            className: ['anchor-link'],
          },
        },
      ],
      [
        rehypePrettyCode,
        {
          // High-contrast light theme: github-light's orange/red fall under 4.5:1 on paper. Light card in light/sepia, dark card in dark: tokens carry both colours as CSS variables (globals.css)
          theme: { light: 'github-light-high-contrast', dark: 'github-dark' },
          keepBackground: false,
          // Fences without a language still get the figure, header bar and line numbers
          defaultLang: { block: 'text' },
        },
      ],
    ],
  },
});

export default withBundleAnalyzer(withMDX(nextConfig));
