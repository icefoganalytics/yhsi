import qs from "qs"

import { serializeQuery } from "@/api/base-api"

// Keep in sync with api/src/utils/enhanced-qs-decoder.ts
const API_QUERY_PARSER_OPTIONS = {
  allowPrototypes: true,
  arrayLimit: 1000,
  strictNullHandling: true,
}

describe("web/src/api/base-api.ts", () => {
  describe("serializeQuery", () => {
    test("when filters hold id lists, the API decodes each filter back to a list", () => {
      // Arrange
      const params = {
        filters: {
          includingCommunityIds: [1, 2],
          excludingSiteStatusIds: [3],
        },
      }

      // Act
      const query = serializeQuery(params)

      // Assert
      expect(qs.parse(query, API_QUERY_PARSER_OPTIONS)).toEqual({
        filters: {
          includingCommunityIds: ["1", "2"],
          excludingSiteStatusIds: ["3"],
        },
      })
    })

    test("when a filter is null, the API decodes it as null rather than an empty string", () => {
      // Arrange
      const params = {
        filters: {
          revisedByContains: null,
        },
      }

      // Act
      const query = serializeQuery(params)

      // Assert
      expect(qs.parse(query, API_QUERY_PARSER_OPTIONS)).toEqual({
        filters: {
          revisedByContains: null,
        },
      })
    })

    test("when ordering by several columns, the API decodes each order as its own list", () => {
      // Arrange
      const params = {
        order: [
          ["primaryName", "ASC"],
          ["community", "name", "DESC"],
        ],
      }

      // Act
      const query = serializeQuery(params)

      // Assert
      expect(qs.parse(query, API_QUERY_PARSER_OPTIONS)).toEqual({
        order: [
          ["primaryName", "ASC"],
          ["community", "name", "DESC"],
        ],
      })
    })

    test("when a filter list is longer than qs's default 20 item limit, the API still decodes a list", () => {
      // Arrange
      const ntsMapSheets = Array.from({ length: 25 }, (_, index) => `105D/${index + 1}`)
      const params = {
        filters: {
          includingNtsMapSheets: ntsMapSheets,
        },
      }

      // Act
      const query = serializeQuery(params)

      // Assert
      expect(qs.parse(query, API_QUERY_PARSER_OPTIONS)).toEqual({
        filters: {
          includingNtsMapSheets: ntsMapSheets,
        },
      })
    })
  })
})
