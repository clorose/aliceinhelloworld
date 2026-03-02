// remark plugin: a paragraph holding only an image, ![alt](./file.png "caption"), becomes <Figure>
// (components/mdx-components.tsx) with its width and height read from the file, so the page doesn't jump as it loads.
// A relative path is the post's own folder: content/blog/ai/3d/post.mdx + ./a.png → public/posts/ai/3d/post/a.png.
// A missing file or empty alt stops the build instead of shipping a broken image.
import fs from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';

const attr = (name, value) => ({ type: 'mdxJsxAttribute', name, value });
const num = (name, n) => ({
  type: 'mdxJsxAttribute',
  name,
  value: {
    type: 'mdxJsxAttributeValueExpression',
    value: String(n),
    data: { estree: { type: 'Program', sourceType: 'module', body: [{ type: 'ExpressionStatement', expression: { type: 'Literal', value: n, raw: String(n) } }] } },
  },
});

function resolve(url, file) {
  if (/^https?:\/\//.test(url)) return { src: url };
  let src = url;
  if (!url.startsWith('/')) {
    const id = path.relative(path.join(process.cwd(), 'content/blog'), file.path).replace(/\.mdx$/, '').split(path.sep).join('/');
    src = path.posix.join('/posts', id, url);
  }
  const disk = path.join(process.cwd(), 'public', src);
  if (!fs.existsSync(disk)) throw new Error(`이미지 없음: ${url} → public${src} (${file.path})`);
  const { width, height } = imageSize(fs.readFileSync(disk));
  return { src, width, height };
}

function walk(node, file) {
  if (!Array.isArray(node.children)) return;
  node.children = node.children.map((child) => {
    const kids = child.type === 'paragraph' ? child.children.filter((k) => !(k.type === 'text' && !k.value.trim())) : [];
    if (kids.length === 1 && kids[0].type === 'image') {
      const img = kids[0];
      if (!img.alt?.trim()) throw new Error(`이미지 설명(alt) 없음: ${img.url} (${file.path})`);
      const { src, width, height } = resolve(img.url, file);
      const attributes = [attr('src', src), attr('alt', img.alt)];
      if (width && height) attributes.push(num('width', width), num('height', height));
      if (img.title) attributes.push(attr('caption', img.title));
      return { type: 'mdxJsxFlowElement', name: 'Figure', attributes, children: [] };
    }
    walk(child, file);
    return child;
  });
}

export default function remarkFigure() {
  return (tree, file) => walk(tree, file);
}
