// Mocks
// Note: mocks must be imported first, or in this file first or mocking effect will not be applied
export { mockCurrentUser } from "./mock-current-user"

// App Instance
export { request } from "./request"

// Legacy (Knex-only) records
export { createLegacyAirCrash } from "./legacy-air-crashes"
export {
  createLegacyCommunity,
  createLegacyFirstNation,
  createLegacyFirstNationAssociation,
  createLegacyPlace,
} from "./legacy-places"
