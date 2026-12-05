import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const articles = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/articles",
    generateId: ({ entry }) => entry.replace(/\\/g, "/").split("/").pop()!.replace(/\.(md|mdx)$/i, ""),
  }),
  schema: z
    .object({
      title: z.string().optional(),
      seo_title: z.string().optional(),
      description: z.string().optional(),
      meta_description: z.string().optional(),
      slug: z.string().optional(),
      date: z.coerce.date().optional(),
      pubDate: z.coerce.date().optional(),
      updated: z.coerce.date().optional(),
      tags: z.array(z.string()).optional(),
      author: z.string().optional(),
      category: z.enum(["investing", "saving", "side-job", "credit-card", "career"]).optional(),
    })
    .passthrough(),
});

export const collections = { articles };
