import { liteClient } from "algoliasearch/lite";

const APP_ID = "Y3QRV216KL";
const SEARCH_KEY =
  typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_ALGOLIA_SEARCH_KEY
    ? (import.meta as any).env.VITE_ALGOLIA_SEARCH_KEY
    : "c0f72e5c62250ac258c2cf4a3896c19d";

export const algoliaClient = liteClient(APP_ID, SEARCH_KEY);

export const INDEX_NAME = "d10prod_apprenticeships";
