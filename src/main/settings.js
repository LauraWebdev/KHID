import fs from 'node:fs';
import path from 'node:path';

const FILE_NAME = 'settings.json';

// Settings are a flat list of keys like "output.defaultPath", stored as JSON
class Settings {
    #filePath;
    #values = {};

    constructor(folder) {
        this.folder = folder;
        this.#filePath = path.join(folder, FILE_NAME);

        if (fs.existsSync(this.#filePath)) {
            this.#values = this.#read();
        }
    }

    getAll() {
        return { ...this.#values };
    }

    get(key, defaultValue = null) {
        return this.#values[key] ?? defaultValue;
    }

    set(key, value) {
        this.#values[key] = value;
        this.#save();
    }

    #read() {
        try {
            const values = JSON.parse(fs.readFileSync(this.#filePath, 'utf8'));
            return values && typeof values === 'object' && !Array.isArray(values) ? values : {};
        } catch (error) {
            console.error(`[Settings] Couldn't read ${this.#filePath}: ${error.message}`);
            return {};
        }
    }

    #save() {
        fs.mkdirSync(this.folder, { recursive: true });
        // Write to a temporary file first, then rename
        const temporaryPath = `${this.#filePath}.tmp`;
        fs.writeFileSync(temporaryPath, JSON.stringify(this.#values));
        fs.renameSync(temporaryPath, this.#filePath);
    }
}

export { Settings };
