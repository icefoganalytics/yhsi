// CSV export matching the previous JSON-to-CSV button output (papaparse `unparse` defaults):
// header row from the first row's keys, "," delimiter, "\r\n" line endings, values quoted only
// when needed, and a UTF-8 byte order mark so Excel detects the encoding.

const DELIMITER = ","
const NEWLINE = "\r\n"
const BYTE_ORDER_MARK = "\ufeff"
const QUOTE_TRIGGERS = ["\r", "\n", '"', BYTE_ORDER_MARK, DELIMITER]

function formatCell(value) {
  if (value === undefined || value === null) return ""
  if (value instanceof Date) return JSON.stringify(value).slice(1, 25)

  const text = value.toString().replace(/"/g, '""')
  const needsQuotes =
    QUOTE_TRIGGERS.some((trigger) => text.includes(trigger)) ||
    text.startsWith(" ") ||
    text.endsWith(" ")

  return needsQuotes ? `"${text}"` : text
}

/**
 * Builds CSV text from an array of objects.
 * @param {Object[]} rows
 * @param {Object} [options]
 * @param {string[]} [options.fields] keys to export (default: every key)
 * @param {Object<string, string>} [options.labels] header label per key (default: the key)
 * @returns {string}
 */
export function buildCsv(rows, { fields, labels } = {}) {
  const mappedRows = rows.map((row) => {
    const keys = fields ? fields.filter((key) => key in row) : Object.keys(row)
    return keys.reduce((mapped, key) => {
      mapped[(labels && labels[key]) || key] = row[key]
      return mapped
    }, {})
  })
  if (mappedRows.length === 0) return ""

  const columns = Object.keys(mappedRows[0])
  const lines = [columns.map(formatCell).join(DELIMITER)]
  mappedRows.forEach((row) => {
    lines.push(columns.map((column) => formatCell(row[column])).join(DELIMITER))
  })
  return lines.join(NEWLINE)
}

/**
 * Downloads rows as a UTF-8 CSV file (with BOM), named "data.csv" unless overridden.
 * @param {Object[]} rows
 * @param {Object} [options]
 * @param {string} [options.filename] default "data.csv"
 * @param {string[]} [options.fields]
 * @param {Object<string, string>} [options.labels]
 */
export function downloadCsv(rows, { filename = "data.csv", fields, labels } = {}) {
  if (!rows || rows.length === 0) {
    console.error("No data to export")
    return
  }

  const csv = BYTE_ORDER_MARK + buildCsv(rows, { fields, labels })
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  // Revoke later, as file-saver does, so slower browsers can start the download first.
  setTimeout(() => URL.revokeObjectURL(url), 40000)
}
