// Boats and burials are mounted under plural API prefixes (/api/boats, /api/burials);
// every other record type's router is mounted under its own name.
const RECORD_API_PREFIXES = {
  boat: "boats",
  burial: "burials",
}

export function recordPhotosLinkUrl(record, recordId) {
  const prefix = RECORD_API_PREFIXES[record] ?? record
  return `/${prefix}/${recordId}/photos/link`
}

export default recordPhotosLinkUrl
