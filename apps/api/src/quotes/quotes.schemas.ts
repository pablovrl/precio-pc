import { z } from 'zod';
import {
  SOLOTODO_CATEGORY_IDS,
  type ComponentType,
} from '../solotodo/solotodo.constants.js';

const componentTypes = Object.keys(SOLOTODO_CATEGORY_IDS) as ComponentType[];

export const createQuoteSchema = z.object({
  components: z
    .array(
      z.object({
        type: z.enum(componentTypes),
        search: z.string().trim().min(1).max(200),
        quantity: z.number().int().min(1).max(100),
      }),
    )
    .min(1)
    .max(30),
});

export type CreateQuote = z.infer<typeof createQuoteSchema>;
