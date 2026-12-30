import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    description: z.string(),
    category: z.enum(['技术', '读书', '随笔']),
    tags: z.array(z.string()).default([]),
    lang: z.enum(['zh', 'en', 'de', 'nl']).optional(),
    translationKey: z.string().min(1).optional(),
    legacyPath: z.string().regex(/^\/.*\/$/).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
