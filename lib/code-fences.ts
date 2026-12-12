import type { Root, RootContent } from "mdast";

const aliases = new Map(
  Object.entries({
    python3: "python",
    py: "python",
    golang: "go",
    rs: "rust",
    rb: "ruby",
    kt: "kotlin",
    "c++": "cpp",
    "c#": "csharp",
    tsconfig: "jsonc",
    javascript: "js",
    typescript: "ts",
    postgresql: "sql",
    postgres: "sql",
    pgsql: "sql",
    psql: "sql",
    mysql: "sql",
    env: "dotenv",
    ".env": "dotenv",
    yml: "yaml",
    docker: "dockerfile",
    ps1: "powershell",
    txt: "plaintext",
    text: "plaintext",
    math: "latex",
    md: "markdown",
  }),
);

// Change fenced language identifiers only. Inline code and metadata stay intact.
export function remarkCodeFences() {
  function normalize(node: Root | RootContent) {
    if (node.type === "code" && node.lang) {
      const lang = node.lang.toLowerCase();
      node.lang = aliases.get(lang) ?? lang;
    }
    if ("children" in node) node.children.forEach(normalize);
  }
  return normalize;
}
