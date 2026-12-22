import type { FullConfig } from '@playwright/test';
import { once } from 'node:events';
import { createConnection, createServer, type Socket } from 'node:net';

const host = '127.0.0.1';
const portKey = 'uibankTestSchedulerPort';
export const schedulerWaitMs = 120_000;

type SlotRequest = { socket: Socket; exclusive: boolean };

export default async function startTestScheduler(config: FullConfig) {
    if (config.workers === 1) return;

    const clients = new Set<Socket>();
    const active = new Set<Socket>();
    const queue: SlotRequest[] = [];
    let exclusiveSocket: Socket | undefined;

    function grantWaitingSlots(): void {
        while (!exclusiveSocket && queue.length > 0) {
            const next = queue[0];
            if (!next || (next.exclusive && active.size > 0)) return;

            queue.shift();
            if (next.socket.destroyed) continue;

            active.add(next.socket);
            if (next.exclusive) exclusiveSocket = next.socket;
            next.socket.write('G');
        }
    }

    const server = createServer(socket => {
        clients.add(socket);
        socket.on('error', () => socket.destroy());
        socket.once('data', data => {
            const mode = data.toString('ascii');
            if (mode !== 'S' && mode !== 'X') {
                socket.destroy();
                return;
            }

            queue.push({ socket, exclusive: mode === 'X' });
            grantWaitingSlots();
        });
        socket.once('close', () => {
            clients.delete(socket);
            active.delete(socket);
            if (exclusiveSocket === socket) exclusiveSocket = undefined;

            const pendingIndex = queue.findIndex(request => request.socket === socket);
            if (pendingIndex !== -1) queue.splice(pendingIndex, 1);
            grantWaitingSlots();
        });
    });

    await once(server.listen(0, host), 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') {
        server.close();
        throw new Error('Could not get the test scheduler port.');
    }
    config.metadata[portKey] = address.port;

    return async () => {
        for (const socket of clients) socket.destroy();
        await new Promise<void>((resolve, reject) =>
            server.close(error => error ? reject(error) : resolve())
        );
    };
}

export async function acquireTestSlot(config: FullConfig, exclusive: boolean): Promise<() => void> {
    if (config.workers === 1) return () => {};

    const port: unknown = config.metadata[portKey];
    if (typeof port !== 'number') {
        throw new Error('The Playwright global setup did not start the test scheduler.');
    }

    const socket = createConnection({ host, port });
    socket.on('error', () => socket.destroy());
    const options = { signal: AbortSignal.timeout(schedulerWaitMs) };

    try {
        const grant = once(socket, 'data', options);
        const disconnect = once(socket, 'close', options).then(() => {
            throw new Error('The test scheduler connection closed before granting a slot.');
        });
        socket.write(exclusive ? 'X' : 'S');
        const [response]: unknown[] = await Promise.race([grant, disconnect]);
        if (!Buffer.isBuffer(response) || response.toString('ascii') !== 'G') {
            throw new Error('The test scheduler returned an invalid response.');
        }
        return () => socket.destroy();
    } catch (error) {
        socket.destroy();
        throw new Error('Could not acquire a test scheduler slot.', { cause: error });
    }
}
