import { isNil } from "lodash"

/**
 * Returns the row ids from `linkPhotos` that are not in `linkedRowIds`, each once, in request order.
 *
 * Ids are compared case-insensitively: `dbo.Photo.RowId` is a uniqueidentifier that reads back
 * upper-case, while the varchar `Photo_RowID` link columns keep whatever case was written.
 */
export default function unlinkedPhotoRowIds(
  linkPhotos: Array<{ rowId?: unknown }>,
  linkedRowIds: Array<string | null>
): string[] {
  const seenRowIds = new Set(
    linkedRowIds
      .filter((rowId): rowId is string => !isNil(rowId))
      .map((rowId) => rowId.toLowerCase())
  )
  const rowIds: string[] = []

  for (const { rowId } of linkPhotos) {
    if (isNil(rowId)) {
      throw new Error("Every photo to link must have a rowId")
    }

    const rowIdString = String(rowId)
    const normalizedRowId = rowIdString.toLowerCase()
    if (seenRowIds.has(normalizedRowId)) continue

    seenRowIds.add(normalizedRowId)
    rowIds.push(rowIdString)
  }

  return rowIds
}
