'use strict';

const VALID_STATUSES = ['pendiente', 'en_progreso', 'completada'];
const VALID_PRIORITIES = ['baja', 'media', 'alta'];
const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 300;

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.code = 'VALIDATION_ERROR';
  }
}

function validateNewTask({ title, description = '', priority = 'media' } = {}) {
  if (typeof title !== 'string' || title.trim().length === 0) {
    throw new ValidationError('El titulo de la tarea es obligatorio y no puede estar vacio.');
  }

  const cleanTitle = title.trim();
  if (cleanTitle.length > MAX_TITLE_LENGTH) {
    throw new ValidationError(`El titulo no puede superar los ${MAX_TITLE_LENGTH} caracteres.`);
  }

  if (typeof description !== 'string') {
    throw new ValidationError('La descripcion debe ser un texto valido.');
  }

  const cleanDescription = description.trim();
  if (cleanDescription.length > MAX_DESCRIPTION_LENGTH) {
    throw new ValidationError(`La descripcion no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres.`);
  }

  const cleanPriority = typeof priority === 'string' ? priority.trim().toLowerCase() : '';
  if (!VALID_PRIORITIES.includes(cleanPriority)) {
    throw new ValidationError(
      `Prioridad invalida "${priority}". Valores permitidos: ${VALID_PRIORITIES.join(', ')}.`
    );
  }

  return {
    title: cleanTitle,
    description: cleanDescription,
    priority: cleanPriority
  };
}

function validateStatus(status) {
  const cleanStatus = typeof status === 'string' ? status.trim().toLowerCase() : '';
  if (!VALID_STATUSES.includes(cleanStatus)) {
    throw new ValidationError(
      `Estado invalido "${status}". Valores permitidos: ${VALID_STATUSES.join(', ')}.`
    );
  }
  return cleanStatus;
}

function validateId(id) {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new ValidationError('El ID de la tarea debe ser un numero entero positivo.');
  }
  return parsed;
}

module.exports = {
  VALID_STATUSES,
  VALID_PRIORITIES,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  ValidationError,
  validateNewTask,
  validateStatus,
  validateId
};
