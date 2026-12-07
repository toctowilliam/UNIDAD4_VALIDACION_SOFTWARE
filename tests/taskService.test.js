'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { JsonStorage } = require('../src/storage');
const { TaskService, NotFoundError } = require('../src/taskService');
const { ValidationError, MAX_TITLE_LENGTH } = require('../src/validator');

describe('Auditoria de calidad - Suite automatizada del Gestor de Tareas', () => {
  let tempDir;
  let tempFile;
  let service;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gestor-tareas-test-'));
    tempFile = path.join(tempDir, 'tareas.json');
    service = new TaskService(new JsonStorage(tempFile));
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('CP-01 (Positivo): crea una tarea valida y persiste el registro en archivo JSON', () => {
    const task = service.createTask({
      title: 'Preparar plan de pruebas',
      description: 'Definir casos segun ISO 29119',
      priority: 'alta'
    });

    assert.equal(task.id, 1);
    assert.equal(task.title, 'Preparar plan de pruebas');
    assert.equal(task.priority, 'alta');
    assert.equal(task.status, 'pendiente');
    assert.ok(fs.existsSync(tempFile));

    const persisted = JSON.parse(fs.readFileSync(tempFile, 'utf8'));
    assert.equal(persisted.tasks.length, 1);
    assert.equal(persisted.tasks[0].title, 'Preparar plan de pruebas');
  });

  it('CP-02 (Positivo): consulta todas las tareas y filtra correctamente por estado', () => {
    const t1 = service.createTask({ title: 'Tarea uno', priority: 'media' });
    service.createTask({ title: 'Tarea dos', priority: 'baja' });
    service.updateTaskStatus(t1.id, 'completada');

    const all = service.listTasks();
    const pending = service.listTasks({ status: 'pendiente' });
    const completed = service.listTasks({ status: 'completada' });

    assert.equal(all.length, 2);
    assert.equal(pending.length, 1);
    assert.equal(pending[0].title, 'Tarea dos');
    assert.equal(completed.length, 1);
    assert.equal(completed[0].title, 'Tarea uno');
  });

  it('CP-03 (Positivo): actualiza el estado de una tarea existente y guarda el cambio', () => {
    const created = service.createTask({ title: 'Documentar matriz de calidad' });
    const inProgress = service.updateTaskStatus(created.id, 'en_progreso');
    const done = service.updateTaskStatus(created.id, 'completada');

    assert.equal(inProgress.status, 'en_progreso');
    assert.equal(done.status, 'completada');

    const reloaded = new TaskService(new JsonStorage(tempFile)).getTaskById(created.id);
    assert.equal(reloaded.status, 'completada');
  });

  it('CP-04 (Positivo): elimina una tarea existente y confirma su borrado en JSON', () => {
    const t1 = service.createTask({ title: 'Eliminar esta tarea' });
    const t2 = service.createTask({ title: 'Conservar esta tarea' });

    const deleted = service.deleteTask(t1.id);
    assert.equal(deleted.id, t1.id);

    const remaining = service.listTasks();
    assert.equal(remaining.length, 1);
    assert.equal(remaining[0].id, t2.id);
  });

  it('CP-05 (Negativo): rechaza la creacion de una tarea con titulo vacio o solo espacios', () => {
    assert.throws(
      () => service.createTask({ title: '' }),
      (err) => err instanceof ValidationError && err.code === 'VALIDATION_ERROR'
    );

    assert.throws(
      () => service.createTask({ title: '     ' }),
      (err) => err instanceof ValidationError && err.code === 'VALIDATION_ERROR'
    );

    assert.equal(service.listTasks().length, 0);
  });

  it('CP-06 (Limite): acepta titulo de 100 caracteres exactos y rechaza 101 caracteres', () => {
    const validTitle = 'A'.repeat(MAX_TITLE_LENGTH);
    const overLimitTitle = 'B'.repeat(MAX_TITLE_LENGTH + 1);

    const created = service.createTask({ title: validTitle });
    assert.equal(created.title.length, MAX_TITLE_LENGTH);

    assert.throws(
      () => service.createTask({ title: overLimitTitle }),
      (err) => err instanceof ValidationError && err.code === 'VALIDATION_ERROR'
    );
  });

  it('CP-07 (Negativo): rechaza estado invalido o ID inexistente sin alterar datos previos', () => {
    const created = service.createTask({ title: 'Tarea estable' });

    assert.throws(
      () => service.updateTaskStatus(created.id, 'cancelada'),
      (err) => err instanceof ValidationError
    );

    assert.throws(
      () => service.updateTaskStatus(999, 'completada'),
      (err) => err instanceof NotFoundError
    );

    assert.throws(
      () => service.deleteTask(999),
      (err) => err instanceof NotFoundError
    );

    const unchanged = service.getTaskById(created.id);
    assert.equal(unchanged.status, 'pendiente');
  });

  it('CP-08 (Recuperacion): se recupera de un archivo JSON corrupto creando respaldo y operando sin caidas', () => {
    fs.writeFileSync(tempFile, '{ "tasks": [ contenido corrupto sin cerrar', 'utf8');

    const tasks = service.listTasks();
    const recovery = service.getLastRecoveryInfo();

    assert.deepEqual(tasks, []);
    assert.equal(recovery.recovered, true);
    assert.ok(recovery.backupPath && fs.existsSync(recovery.backupPath));

    const newTask = service.createTask({ title: 'Tarea tras recuperacion' });
    assert.equal(newTask.id, 1);
    assert.equal(service.listTasks().length, 1);
  });
});
