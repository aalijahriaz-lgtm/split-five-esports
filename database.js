// IndexedDB keeps this classroom demo on the current browser and origin.
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("SplitFiveSemester", 1);

        request.onupgradeneeded = () => {
            const db = request.result;
            db.createObjectStore("users", { keyPath: "email" });
            db.createObjectStore("messages", { keyPath: "id", autoIncrement: true });

            const games = db.createObjectStore("games", { keyPath: "rank" });
            for (const game of gameData) {
                games.add(game);
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function database(store, action, value) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const mode = action === "add" ? "readwrite" : "readonly";
        const transaction = db.transaction(store, mode);
        const table = transaction.objectStore(store);
        const request = action === "getAll" ? table.getAll() : table[action](value);

        transaction.oncomplete = () => {
            db.close();
            resolve(request.result);
        };

        transaction.onabort = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

async function hashPassword(password, salt) {
    const key = await crypto.subtle.importKey(
        "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
    );

    const options = {
        name: "PBKDF2",
        salt: new Uint8Array(salt),
        iterations: 600000,
        hash: "SHA-256"
    };

    const bytes = await crypto.subtle.deriveBits(options, key, 256);
    return Array.from(new Uint8Array(bytes)).join("-");
}
