// remark plugin: puts each run of neighbouring <Stat /> into one <div className="stat-row">,
// so the stats share one ruled row across the measure (styled in app/(blog)/blog.css).
const isStat = (n) => n.type === 'mdxJsxFlowElement' && n.name === 'Stat';

function group(node) {
  if (!Array.isArray(node.children)) return;
  const out = [];
  for (const child of node.children) {
    group(child);
    const last = out[out.length - 1];
    if (isStat(child) && last?.type === 'mdxJsxFlowElement' && last.name === 'div' && last.data?.statRow) last.children.push(child);
    else if (isStat(child))
      out.push({ type: 'mdxJsxFlowElement', name: 'div', attributes: [{ type: 'mdxJsxAttribute', name: 'className', value: 'stat-row' }], children: [child], data: { statRow: true } });
    else out.push(child);
  }
  node.children = out;
}

export default function remarkStatRow() {
  return (tree) => group(tree);
}
