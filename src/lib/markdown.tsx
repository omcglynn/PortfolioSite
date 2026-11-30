import { Fragment, type ReactNode } from 'react';

/**
 * A tiny Markdown renderer for the text files on the virtual drive: headings,
 * **bold**, *italic*, [links](url) and line breaks. It builds React elements,
 * so file contents are never injected as HTML.
 */
export function renderMarkdown(text: string, onLink: (href: string) => void): ReactNode {
  return text.split('\n').map((line, i) => {
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      const Tag = (['h2', 'h3', 'h4'] as const)[h[1].length - 1];
      return <Tag key={i}>{inline(h[2], onLink)}</Tag>;
    }
    return (
      <Fragment key={i}>
        {inline(line, onLink)}
        <br />
      </Fragment>
    );
  });
}

const INLINE = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)]+)\)/g;

function inline(text: string, onLink: (href: string) => void): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(<strong key={m.index}>{inline(m[1], onLink)}</strong>);
    else if (m[2] !== undefined) out.push(<em key={m.index}>{m[2]}</em>);
    else {
      const href = m[4];
      out.push(
        <a
          key={m.index}
          href={href}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            e.preventDefault();
            onLink(href);
          }}
        >
          {m[3]}
        </a>,
      );
    }
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}
