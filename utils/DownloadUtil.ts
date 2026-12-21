import { Download } from '@playwright/test';
import { mkdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

export class DownloadUtil {
    static async verifyPdf(filePath: string): Promise<void> {
        const bytes = await readFile(filePath);
        if (bytes.subarray(0, 5).toString('ascii') !== '%PDF-') {
            throw new Error('Expected the downloaded account statement to be a PDF.');
        }
    }

    static async saveAndVerify(
        download: Download,
        destinationDirectory: string,
        fallbackFileName?: string
    ): Promise<string> {
        const failure = await download.failure();
        if (failure) {
            throw new Error(`Download failed: ${failure}`);
        }

        // WebKit can deliver the statement blob without a suggested filename.
        const fileName = path.basename(download.suggestedFilename() || fallbackFileName || '');
        if (!fileName) {
            throw new Error('Download did not provide a filename.');
        }

        await mkdir(destinationDirectory, { recursive: true });

        const destinationPath = path.join(destinationDirectory, fileName);
        await download.saveAs(destinationPath);

        const fileInfo = await stat(destinationPath);
        if (!fileInfo.isFile() || fileInfo.size === 0) {
            throw new Error(`Downloaded file was not created or is empty: ${destinationPath}`);
        }

        return destinationPath;
    }
}
