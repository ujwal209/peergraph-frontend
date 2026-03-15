import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // remark-math, rehype-katex, remark-gfm are ESM-only — Next.js must transpile them
  transpilePackages: [
    "remark-math",
    "rehype-katex",
    "remark-gfm",
    "react-markdown",
    "vfile",
    "vfile-message",
    "unified",
    "bail",
    "is-plain-obj",
    "trough",
    "remark-parse",
    "remark-rehype",
    "mdast-util-to-hast",
    "hast-util-to-jsx-runtime",
    "hast-util-whitespace",
    "property-information",
    "space-separated-tokens",
    "comma-separated-tokens",
    "unist-util-visit",
    "unist-util-is",
    "unist-util-position",
    "mdast-util-math",
    "hast-util-to-text",
    "micromark-extension-math",
    "micromark",
    "decode-named-character-reference",
  ],
};

export default nextConfig;