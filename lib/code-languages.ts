export const codeLanguages = {
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  jsx: "JSX",
  vue: "Vue",
  html: "HTML",
  css: "CSS",
  python: "Python",
  go: "Go",
  java: "Java",
  kotlin: "Kotlin",
  rust: "Rust",
  c: "C",
  cpp: "C++",
  csharp: "C#",
  php: "PHP",
  ruby: "Ruby",
  swift: "Swift",
  sql: "SQL",
  bash: "Bash",
  powershell: "PowerShell",
  json: "JSON",
  jsonc: "JSONC",
  yaml: "YAML",
  toml: "TOML",
  xml: "XML",
  dotenv: ".env",
  dockerfile: "Dockerfile",
  nginx: "Nginx",
  http: "HTTP",
  graphql: "GraphQL",
  diff: "Diff",
  markdown: "Markdown",
  plaintext: "纯文本",
};

export function languageLabel(language: string) {
  return Object.hasOwn(codeLanguages, language)
    ? codeLanguages[language as keyof typeof codeLanguages]
    : language;
}
