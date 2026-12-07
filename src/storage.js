'use strict';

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

  createInitialData() {
    return { lastId: 0, tasks: [] };
  }

  isValidStructure(parsed) {
    return (
      parsed !== null &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed) &&
      typeof parsed.lastId === 'number' &&
      Number.isInteger(parsed.lastId) &&
      parsed.lastId >= 0 &&
      Array.isArray(parsed.tasks)
    );
  }

  recoverCorruptFile() {
    const backupPath = `${this.filePath}.corrupto.${Date.now()}.bak`;
    try {
      if (fs.existsSync(this.filePath)) {
        fs.copyFileSync(this.filePath, backupPath);
      }
      const cleanData = this.createInitialData();
      this.save(cleanData);
      return {
        ...cleanData,
        recovered: true,
        backupPath
      };
    } catch (error) {
      throw new StorageError('No fue posible recuperar el archivo de datos danado.', error);
    }
  }

  load() {
    this.ensureDirectory();

    if (!fs.existsSync(this.filePath)) {
      const initial = this.createInitialData();
      this.save(initial);
      return { ...initial, recovered: false, backupPath: null };
    }

    let raw;
    try {
      raw = fs.readFileSync(this.filePath, 'utf8');
    } catch (error) {
      throw new StorageError('Error al leer el archivo de tareas.', error);
    }

    if (raw.trim().length === 0) {
      return this.recoverCorruptFile();
    }

    try {
      const parsed = JSON.parse(raw);
      if (!this.isValidStructure(parsed)) {
        return this.recoverCorruptFile();
      }
      return {
        lastId: parsed.lastId,
        tasks: parsed.tasks,
        recovered: false,
        backupPath: null
      };
    } catch (_parseError) {
      // Correccion de DEF-01: respalda el JSON corrupto e inicializa una estructura limpia
      return this.recoverCorruptFile();
    }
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

    const tempPath = `${this.filePath}.tmp`;
    try {
      fs.writeFileSync(tempPath, payload, 'utf8');
      fs.renameSync(tempPath, this.filePath);
    } catch (error) {
      if (fs.existsSync(tempPath)) {
        try {
          fs.unlinkSync(tempPath);
        } catch (_cleanupError) {
          // Ignorar fallo al limpiar temporal
        }
      }
      throw new StorageError('Error al guardar el archivo de tareas.', error);
    }
  }
}

module.exports = {
  JsonStorage,
  StorageError
};
