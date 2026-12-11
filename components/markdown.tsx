import type { ComponentProps } from "react";
import { MarkdownAsync, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode, {
  type Options as PrettyCodeOptions,
} from "rehype-pretty-code";
import { CodeBlock } from "./code-block";

const prettyCodeOptions: PrettyCodeOptions = {
  theme: {
    light: "github-light",
    dark: "github-dark",
  },
  keepBackground: false,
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
  pre: CodeBlock,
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
  return (
    <div className="doc-prose">
      <MarkdownAsync
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypePrettyCode, prettyCodeOptions]]}
        components={markdownComponents}
      >
        {content}
      </MarkdownAsync>
    </div>
  );
}
