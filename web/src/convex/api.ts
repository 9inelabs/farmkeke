// The backend's public functions, typed exactly as the Convex code declares
// them: arguments and return values (audit ADM-03, 11 Dec 2026). The types
// come from src/convex/backend/, written by `npm run gen:types` (from the
// repo's convex/ folder with the TypeScript compiler), so a backend change
// that the website doesn't match shows up as a type error here.
// At run time a function reference is only its name, which anyApi builds.
import { anyApi } from "convex/server";
import type { GenericId } from "convex/values";
import type { api as backendApi } from "./backend/_generated/api";

export type Id<T extends string> = GenericId<T>;
export type { Doc } from "./backend/_generated/dataModel";

export const api = anyApi as unknown as typeof backendApi;
