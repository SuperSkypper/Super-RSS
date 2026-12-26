const pendingWrites = new WeakMap<object, Promise<unknown>>();

/** Serialize read-modify-write operations and appends for each vault database. */
export function withWriteLock<T>(key: object, operation: () => Promise<T>): Promise<T> {
    const previous = pendingWrites.get(key) ?? Promise.resolve();
    const pending = previous.catch(() => undefined).then(operation);
    pendingWrites.set(key, pending);
    void pending.finally(() => {
        if (pendingWrites.get(key) === pending) pendingWrites.delete(key);
    }).catch(() => undefined);
    return pending;
}
