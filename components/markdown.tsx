import type { ComponentProps } from "react";
import { cacheLife } from "next/cache";
import { MarkdownAsync, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode, {
  type Options as PrettyCodeOptions,
} from "rehype-pretty-code";
import { remarkCodeFences } from "@/lib/code-fences";
import { CodeBlock } from "./code-block";

const prettyCodeOptions: PrettyCodeOptions = {
  theme: "github-light-default",
  keepBackground: false,
  defaultLang: { block: "plaintext" },
  // CSS handles the grid so blank lines are not padded with spaces on copy.
  grid: false,
};

function HeadingAnchor({
  as: Tag,
  id,
  children,
  ...props
}: ComponentProps<"h2"> & { as: "h2" | "h3" }) {
  if (!id) {
    return <Tag {...props}>{children}</Tag>;
  }

  return (
    <Tag id={id} {...props}>
      <a href={`#${id}`} className="doc-heading-link">
        <span>{children}</span>
        <span className="doc-heading-hash" aria-hidden="true">
          #
        </span>
      </a>
    </Tag>
  );
}

const markdownComponents: Components = {
  pre: ({ node, ...props }) => {
    const code = node?.children[0];
    const numbered =
      code?.type === "element" &&
      Object.hasOwn(code.properties, "data-line-numbers");
    return <CodeBlock {...props} numbered={numbered} />;
  },
  h2: ({ node, ...props }) => {
    void node;
    return <HeadingAnchor as="h2" {...props} />;
  },
  h3: ({ node, ...props }) => {
    void node;
    return <HeadingAnchor as="h3" {...props} />;
  },
  table: ({ node, ...props }) => {
    void node;
    return (
      <div className="doc-table-wrap">
        <table {...props} />
      </div>
    );
  },
};

export async function Markdown({ content }: { content: string }) {
  "use cache";
  // Prerender Shiki's output with the local Markdown.
  cacheLife("max");

  return (
    <div className="doc-prose">
      <MarkdownAsync
        remarkPlugins={[remarkGfm, remarkCodeFences]}
        rehypePlugins={[rehypeSlug, [rehypePrettyCode, prettyCodeOptions]]}
        components={markdownComponents}
      >
        {content}
      </MarkdownAsync>
    </div>
  );
}
