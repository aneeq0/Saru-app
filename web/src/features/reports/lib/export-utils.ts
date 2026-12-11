export type ExportRow = Record<string, string | number | null | undefined>

function escapeCsv(value: string | number | null | undefined): string {
  const raw = value == null ? '' : String(value)
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

export function downloadCsv(
  filename: string,
  columns: Array<{ key: string; header: string }>,
  rows: ExportRow[],
) {
  const header = columns.map((c) => escapeCsv(c.header)).join(',')
  const body = rows
    .map((row) => columns.map((c) => escapeCsv(row[c.key])).join(','))
    .join('\n')
  const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8' })
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`)
}

/** Excel-compatible CSV (.xls extension opens cleanly in Excel). */
export function downloadExcel(
  filename: string,
  columns: Array<{ key: string; header: string }>,
  rows: ExportRow[],
) {
  const header = columns.map((c) => escapeCsv(c.header)).join('\t')
  const body = rows
    .map((row) => columns.map((c) => String(row[c.key] ?? '').replace(/\t/g, ' ')).join('\t'))
    .join('\n')
  const blob = new Blob([`\ufeff${header}\n${body}`], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  })
  const name = filename.replace(/\.(csv|xlsx|xls)$/i, '')
  triggerDownload(blob, `${name}.xls`)
}

export function openPrintablePdf(
  title: string,
  columns: Array<{ key: string; header: string }>,
  rows: ExportRow[],
  meta?: { generatedAt?: string; filters?: string },
) {
  const generatedAt = meta?.generatedAt ?? new Date().toLocaleString()
  const filters = meta?.filters ? `<p style="margin:0 0 12px;color:#64748b;font-size:12px">Filters: ${escapeHtml(meta.filters)}</p>` : ''
  const thead = columns.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')
  const tbody = rows
    .map(
      (row) =>
        `<tr>${columns
          .map((c) => `<td>${escapeHtml(row[c.key] == null ? '—' : String(row[c.key]))}</td>`)
          .join('')}</tr>`,
    )
    .join('')

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Figtree, Arial, sans-serif; color: #172b4d; margin: 24px; }
    h1 { font-size: 18px; margin: 0 0 4px; }
    .meta { color: #64748b; font-size: 12px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 600; }
    tr:nth-child(even) td { background: #fafbfc; }
    @media print {
      body { margin: 12px; }
      button { display: none !important; }
    }
  </style>
</head>
<body>
  <button onclick="window.print()" style="margin-bottom:16px;padding:8px 12px;background:#0f766e;color:#fff;border:0;border-radius:6px;cursor:pointer">Print / Save as PDF</button>
  <h1>${escapeHtml(title)}</h1>
  <p class="meta">Saru International · Generated ${escapeHtml(generatedAt)}</p>
  ${filters}
  <table>
    <thead><tr>${thead}</tr></thead>
    <tbody>${tbody || `<tr><td colspan="${columns.length}">No rows</td></tr>`}</tbody>
  </table>
  <script>window.addEventListener('load', () => setTimeout(() => window.print(), 250))</script>
</body>
</html>`

  const win = window.open('', '_blank', 'noopener,noreferrer,width=960,height=720')
  if (!win) {
    throw new Error('Pop-up blocked. Allow pop-ups to export PDF.')
  }
  win.document.open()
  win.document.write(html)
  win.document.close()
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
