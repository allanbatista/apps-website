import { Link } from 'react-router';
import { Card } from '@/components/ui/card';
import type { PolicyBlock, PolicyDocument } from '@/data/policies';

function PolicyBlockView({ block }: { block: PolicyBlock }) {
  if (block.type === 'paragraph') {
    return (
      <p className="text-base leading-[1.7] text-text-mid lg:text-[18px]">{block.text}</p>
    );
  }

  if (block.type === 'list') {
    return (
      <ul className="list-disc space-y-2 pl-5 text-base leading-[1.7] text-text-mid lg:text-[18px]">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }

  if (block.to.startsWith('/')) {
    return (
      <Link
        to={block.to}
        className="inline-flex min-h-11 items-center font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
      >
        {block.label}
      </Link>
    );
  }

  return (
    <a
      href={block.to}
      className="inline-flex min-h-11 items-center font-semibold text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)]"
    >
      {block.label}
    </a>
  );
}

export function PolicyDocumentView({ doc }: { doc: PolicyDocument }) {
  return (
    <div className="flex flex-col gap-8">
      {doc.sections.map((section) => {
        const blocks = (
          <div className="mt-4 flex flex-col gap-4">
            {section.blocks.map((block, index) => (
              <PolicyBlockView key={index} block={block} />
            ))}
          </div>
        );

        if (section.id === 'resumo') {
          return (
            <Card
              key={section.id}
              className="gap-0 rounded-[24px] border-line border-l-4 border-l-[var(--accent)] bg-surface-2 px-5 py-6 lg:px-7"
            >
              <h2
                id={section.id}
                className="font-display text-2xl leading-[1.2] font-bold text-text-hi lg:text-[32px]"
              >
                {section.heading}
              </h2>
              {blocks}
            </Card>
          );
        }

        return (
          <section key={section.id} aria-labelledby={section.id}>
            <h2
              id={section.id}
              className="font-display text-2xl leading-[1.2] font-bold text-text-hi lg:text-[32px]"
            >
              {section.heading}
            </h2>
            {blocks}
          </section>
        );
      })}
    </div>
  );
}
