import { formatNumber, formatShortDate } from '@/utils/formatters';

export function exportDetailReportToPdf({
    title = 'របាយការណ៍លម្អិត (Detail Report)',
    subtitle = '',
    summaryItems = [],
    chartImages = [],
    columns = [],
    rows = [],
    footerRow = null, // { label: 'សរុបរួមទាំងអស់៖', colSpan: 6, values: ['10,000 ៛', '50,000 ៛'] }
    exportedBy = '',
}) {
    const printWindow = window.open('', '_blank', 'width=1050,height=800');
    if (!printWindow) {
        return false;
    }

    const nowStr = new Date().toLocaleDateString('km-KH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    const summaryHtml =
        summaryItems.length > 0
            ? `
            <div class="summary-grid">
                ${summaryItems
                    .map(
                        (s) => `
                        <div class="summary-card">
                            <div class="summary-label">${s.label}</div>
                            <div class="summary-value">${s.value}</div>
                        </div>
                    `,
                    )
                    .join('')}
            </div>
        `
            : '';

    const chartsHtml =
        chartImages.length > 0
            ? `
            <div class="charts-grid">
                ${chartImages
                    .map(
                        (c) => `
                        <div class="chart-card">
                            <div class="chart-title">${c.title}</div>
                            <img src="${c.dataUrl}" alt="${c.title}" />
                        </div>
                    `,
                    )
                    .join('')}
            </div>
        `
            : '';

    const theadHtml = `
        <tr>
            <th class="center" style="width: 42px;">ល.រ</th>
            ${columns.map((col) => `<th class="${col.align || 'left'}">${col.label}</th>`).join('')}
        </tr>
    `;

    const tbodyHtml =
        rows.length > 0
            ? rows
                  .map((row, idx) => {
                      const cells = columns
                          .map((col) => {
                              let val = row[col.key] ?? '—';
                              if (typeof col.format === 'function') {
                                  val = col.format(row[col.key], row);
                              }
                              return `<td class="${col.align || 'left'} ${col.bold ? 'bold' : ''}">${val}</td>`;
                          })
                          .join('');

                      return `
                        <tr>
                            <td class="center">${idx + 1}</td>
                            ${cells}
                        </tr>
                    `;
                  })
                  .join('')
            : `<tr><td colspan="${columns.length + 1}" class="center">មិនមានទិន្នន័យសម្រាប់ទាញយកទេ</td></tr>`;

    const tfootHtml =
        footerRow && rows.length > 0
            ? `
            <tfoot>
                <tr class="total-row">
                    <td colspan="${footerRow.colSpan || 1}" class="right bold">${footerRow.label || 'សរុបរួម៖'}</td>
                    ${(footerRow.values || []).map((v) => `<td class="right bold">${v}</td>`).join('')}
                </tr>
            </tfoot>
        `
            : '';

    const htmlContent = `
        <!DOCTYPE html>
        <html lang="km">
        <head>
            <meta charset="UTF-8" />
            <title>${title}</title>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
            <link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;600;700&display=swap" rel="stylesheet" />
            <style>
                * {
                    box-sizing: border-box;
                    font-family: 'Kantumruy Pro', 'Battambang', sans-serif;
                }
                body {
                    margin: 0;
                    padding: 24px;
                    color: #0f172a;
                    font-size: 12px;
                }
                .header {
                    text-align: center;
                    margin-bottom: 18px;
                    border-bottom: 2px solid #e2e8f0;
                    padding-bottom: 12px;
                }
                .header h1 {
                    margin: 0 0 4px;
                    font-size: 18px;
                    font-weight: 700;
                    color: #1e293b;
                }
                .header .subtitle {
                    margin: 0 0 4px;
                    font-size: 12px;
                    font-weight: 600;
                    color: #4f46e5;
                }
                .header .meta {
                    margin: 0;
                    font-size: 11px;
                    color: #64748b;
                }
                .summary-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 10px;
                    margin-bottom: 16px;
                }
                .summary-card {
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                    padding: 10px 12px;
                    background: #f8fafc;
                }
                .summary-label {
                    font-size: 11px;
                    color: #64748b;
                    margin-bottom: 4px;
                }
                .summary-value {
                    font-size: 14px;
                    font-weight: 700;
                    color: #0f172a;
                }
                .charts-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;
                    margin-bottom: 16px;
                    page-break-inside: avoid;
                }
                .chart-card {
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                    padding: 10px;
                    text-align: center;
                }
                .chart-title {
                    font-size: 11px;
                    font-weight: 700;
                    color: #334155;
                    margin-bottom: 6px;
                }
                .chart-card img {
                    max-width: 100%;
                    max-height: 180px;
                    object-fit: contain;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                }
                th, td {
                    border: 1px solid #cbd5e1;
                    padding: 8px 10px;
                }
                th {
                    background-color: #f1f5f9;
                    font-weight: 700;
                    color: #334155;
                }
                tr:nth-child(even) {
                    background-color: #f8fafc;
                }
                tr.total-row td {
                    background-color: #ecfdf5;
                    border-top: 2px solid #94a3b8;
                    color: #065f46;
                }
                .left { text-align: left; }
                .center { text-align: center; }
                .right { text-align: right; }
                .bold { font-weight: 700; }
                @media print {
                    body { padding: 0; }
                    @page { size: A4; margin: 14mm; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>${title}</h1>
                ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ''}
                <p class="meta">កាលបរិច្ឆេទទាញយក៖ ${nowStr}${exportedBy ? ` • ដោយ៖ ${exportedBy}` : ''}</p>
            </div>
            ${summaryHtml}
            ${chartsHtml}
            <table>
                <thead>${theadHtml}</thead>
                <tbody>${tbodyHtml}</tbody>
                ${tfootHtml}
            </table>
            <script>
                window.onload = function () {
                    setTimeout(function () {
                        window.print();
                        window.close();
                    }, 350);
                };
            </script>
        </body>
        </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    return true;
}

export const exportReportToPdf = exportDetailReportToPdf;
