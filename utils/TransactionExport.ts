import { expect } from '@playwright/test';
import { parse } from 'csv-parse/sync';
import { readFile } from 'node:fs/promises';

const expectedHeader = ['type', 'description', 'amount', 'balance', 'date'];
const isoTimestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export async function verifyTransactionCsv(
    filePath: string,
    displayedRows: readonly string[][],
    timeZone: string
): Promise<void> {
    const csv = await readFile(filePath, 'utf8');
    let records: string[][];
    try {
        records = parse(csv, { bom: true, skip_empty_lines: true });
    } catch {
        throw new Error('The downloaded transaction export is not a valid CSV.');
    }

    const [header, ...dataRows] = records;
    expect(
        JSON.stringify(header) === JSON.stringify(expectedHeader),
        `Expected CSV columns in this order: ${expectedHeader.join(', ')}`
    ).toBe(true);
    expect(dataRows.length, 'Expected transaction records in the CSV').toBeGreaterThan(0);
    expect(displayedRows.length, 'Expected visible transactions to compare with the CSV').toBeGreaterThan(0);

    const dateFormat = new Intl.DateTimeFormat('en-US', {
        timeZone, month: '2-digit', day: '2-digit', year: '2-digit',
    });
    const availableRows = new Map<string, number>();

    for (const [index, [type, description, amount, balance, date]] of dataRows.entries()) {
        const timestamp = date && isoTimestamp.test(date) ? Date.parse(date) : NaN;
        if (!type?.trim() || !description?.trim() || !isDecimal(amount) ||
            !isDecimal(balance) || !Number.isFinite(timestamp)) {
            throw new Error(`CSV data row ${index + 1} has missing or invalid transaction fields.`);
        }

        const key = JSON.stringify([
            dateFormat.format(timestamp), usd.format(Number(amount)), usd.format(Number(balance)), description.trim(),
        ]);
        availableRows.set(key, (availableRows.get(key) ?? 0) + 1);
    }

    for (const [index, row] of displayedRows.entries()) {
        const key = JSON.stringify(row);
        const count = availableRows.get(key) ?? 0;
        expect(count, `Visible transaction row ${index + 1} should match a CSV record`).toBeGreaterThan(0);
        availableRows.set(key, count - 1);
    }
}

function isDecimal(value: string | undefined): value is string {
    return value !== undefined && /^-?\d+(?:\.\d+)?$/.test(value) && Number.isFinite(Number(value));
}
