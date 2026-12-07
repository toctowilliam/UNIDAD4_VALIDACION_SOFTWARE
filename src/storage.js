'use strict';

// Version inicial de referencia (Ciclo 1) usada antes de corregir DEF-01.
// Si reemplazas temporalmente src/storage.js con este archivo y ejecutas `npm test`,
// veras fallar el caso CP-08 porque JSON.parse lanza SyntaxError sin recuperacion.

const fs = require('node:fs');
const path = require('node:path');

class StorageError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'StorageError';
    this.code = 'STORAGE_ERROR';
    if (cause) {
      this.cause = cause;
    }
  }
}

class JsonStorage {
  constructor(filePath) {
    this.filePath = filePath || path.join(__dirname, '..', 'data', 'tareas.json');
  }

  ensureDirectory() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  load() {
    this.ensureDirectory();
    if (!fs.existsSync(this.filePath)) {
      const initial = { lastId: 0, tasks: [] };
      this.save(initial);
      return { ...initial, recovered: false, backupPath: null };
    }

    const raw = fs.readFileSync(this.filePath, 'utf8');
    // DEF-01: no controla JSON corrupto ni crea respaldo
    const parsed = JSON.parse(raw);
    return {
      lastId: parsed.lastId || 0,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      recovered: false,
      backupPath: null
    };
  }

  save(data) {
    this.ensureDirectory();
    const payload = JSON.stringify(
      {
        lastId: data.lastId,
        tasks: data.tasks
      },
      null,
      2
    );
    fs.writeFileSync(this.filePath, payload, 'utf8');
  }
}

module.exports = {
  JsonStorage,
  StorageError
};
