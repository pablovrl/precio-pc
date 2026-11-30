import { z } from 'zod';
import {
  SOLOTODO_CATEGORY_IDS,
  type ComponentType,
} from '../solotodo/solotodo.constants.js';

const componentTypes = Object.keys(SOLOTODO_CATEGORY_IDS) as ComponentType[];

export const quoteComponentSchema = z.object({
  type: z.enum(componentTypes),
  search: z.string().trim().min(1).max(200),
  quantity: z.number().int().min(1).max(100),
});

export const createQuoteSchema = z.object({
  components: z.array(quoteComponentSchema).min(1).max(30),
});

export type CreateQuote = z.infer<typeof createQuoteSchema>;

export const extractQuoteSchema = z.object({
  description: z.string().trim().min(1).max(3000),
});

export const extractedQuoteSchema = z.object({
  components: z.array(quoteComponentSchema).max(30),
  warnings: z.array(z.string().trim().min(1).max(500)).max(30),
});

export type ExtractQuote = z.infer<typeof extractQuoteSchema>;
export type ExtractedQuote = z.infer<typeof extractedQuoteSchema>;
