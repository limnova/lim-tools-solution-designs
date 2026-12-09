"use client";

/**
 * Inline scripts must render as executable on the server and inert on the
 * client, otherwise React warns about script tags in components.
 * See "Preventing flash before hydration" in the Next.js docs.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
