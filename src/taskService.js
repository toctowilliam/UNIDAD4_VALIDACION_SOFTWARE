'use strict';

const { JsonStorage } = require('./storage');
const { validateNewTask, validateStatus, validateId } = require('./validator');

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.code = 'NOT_FOUND';
  }
}

class TaskService {
  constructor(storage) {
    this.storage = storage || new JsonStorage();
    this.lastRecovery = { recovered: false, backupPath: null };
  }

  _loadData() {
    const data = this.storage.load();
    this.lastRecovery = {
      recovered: Boolean(data.recovered),
      backupPath: data.backupPath || null
    };
    return data;
  }

  getLastRecoveryInfo() {
    return { ...this.lastRecovery };
  }

  createTask({ title, description = '', priority = 'media' }) {
    const valid = validateNewTask({ title, description, priority });
    const data = this._loadData();
    const now = new Date().toISOString();

    data.lastId += 1;
    const task = {
      id: data.lastId,
      title: valid.title,
      description: valid.description,
      priority: valid.priority,
      status: 'pendiente',
      createdAt: now,
      updatedAt: now
    };

    data.tasks.push(task);
    this.storage.save(data);
    return task;
  }

  listTasks(filters = {}) {
    const data = this._loadData();
    if (filters.status !== undefined && filters.status !== null && filters.status !== '') {
      const validStatus = validateStatus(filters.status);
      return data.tasks.filter((task) => task.status === validStatus);
    }
    return [...data.tasks];
  }

  getTaskById(id) {
    const validId = validateId(id);
    const data = this._loadData();
    const task = data.tasks.find((item) => item.id === validId);
    if (!task) {
      throw new NotFoundError(`No existe ninguna tarea con el ID ${validId}.`);
    }
    return task;
  }

  updateTaskStatus(id, newStatus) {
    const validId = validateId(id);
    const validStatus = validateStatus(newStatus);
    const data = this._loadData();

    const index = data.tasks.findIndex((item) => item.id === validId);
    if (index === -1) {
      throw new NotFoundError(`No existe ninguna tarea con el ID ${validId}.`);
    }

    data.tasks[index] = {
      ...data.tasks[index],
      status: validStatus,
      updatedAt: new Date().toISOString()
    };

    this.storage.save(data);
    return data.tasks[index];
  }

  deleteTask(id) {
    const validId = validateId(id);
    const data = this._loadData();

    const index = data.tasks.findIndex((item) => item.id === validId);
    if (index === -1) {
      throw new NotFoundError(`No existe ninguna tarea con el ID ${validId}.`);
    }

    const [deleted] = data.tasks.splice(index, 1);
    this.storage.save(data);
    return deleted;
  }
}

module.exports = {
  TaskService,
  NotFoundError
};
