import { Download } from '@playwright/test';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

export class DownloadUtil {
    static async saveAndVerify(download: Download, destinationDirectory: string): Promise<string> {
        const failure = await download.failure();
        if (failure) {
            throw new Error(`Download failed: ${failure}`);
        }

        const fileName = path.basename(download.suggestedFilename());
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
