import createClient from 'openapi-fetch';
import type { paths } from './schema';

export type { paths, components } from './schema';
/** Typed client generated from the API's OpenAPI document. Run `npm run openapi` after changing API contracts. */
export const createApi = (baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000') =>
  createClient<paths>({ baseUrl, credentials: 'include' });
