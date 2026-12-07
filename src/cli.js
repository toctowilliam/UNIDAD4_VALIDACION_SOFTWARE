'use strict';

const { JsonStorage, StorageError } = require('./storage');
const { TaskService, NotFoundError } = require('./taskService');
const { ValidationError } = require('./validator');

function printHelp() {
  console.log(`
Gestor de Tareas (CLI) - Auditoria Unidad 4

Uso:
  node src/cli.js add "<titulo>" "[descripcion]" [prioridad]
  node src/cli.js list [estado]
  node src/cli.js get <id>
  node src/cli.js status <id> <pendiente|en_progreso|completada>
  node src/cli.js delete <id>
  node src/cli.js help

Ejemplos:
  node src/cli.js add "Revisar informe U4" "Verificar tablas y capturas" alta
  node src/cli.js list
  node src/cli.js list pendiente
  node src/cli.js status 1 en_progreso
  node src/cli.js delete 1
`);
}

function formatTask(task) {
  const desc = task.description ? ` | Desc: ${task.description}` : '';
  return `#${task.id} [${task.status.toUpperCase()}] (${task.priority}) ${task.title}${desc}`;
}

function checkRecoveryNotice(service) {
  const info = service.getLastRecoveryInfo();
  if (info.recovered) {
    console.warn(`[AVISO] Se detecto un archivo JSON danado. Se creo respaldo en: ${info.backupPath}`);
  }
}

function main(argv = process.argv.slice(2)) {
  const customFile = process.env.TASKS_FILE || undefined;
  const service = new TaskService(new JsonStorage(customFile));

  const [command, ...args] = argv;

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    printHelp();
    return;
  }

  try {
    switch (command) {
      case 'add': {
        const [title, description = '', priority = 'media'] = args;
        const created = service.createTask({ title, description, priority });
        checkRecoveryNotice(service);
        console.log('Tarea creada correctamente:');
        console.log(`  ${formatTask(created)}`);
        break;
      }

      case 'list': {
        const [status] = args;
        const tasks = service.listTasks({ status });
        checkRecoveryNotice(service);
        if (tasks.length === 0) {
          console.log('No hay tareas registradas con ese criterio.');
        } else {
          console.log(`Total de tareas encontradas: ${tasks.length}`);
          tasks.forEach((task) => console.log(`  ${formatTask(task)}`));
        }
        break;
      }

      case 'get': {
        const [id] = args;
        const task = service.getTaskById(id);
        checkRecoveryNotice(service);
        console.log('Detalle de tarea:');
        console.log(`  ${formatTask(task)}`);
        console.log(`  Creada: ${task.createdAt} | Actualizada: ${task.updatedAt}`);
        break;
      }

      case 'status': {
        const [id, newStatus] = args;
        const updated = service.updateTaskStatus(id, newStatus);
        checkRecoveryNotice(service);
        console.log('Estado actualizado correctamente:');
        console.log(`  ${formatTask(updated)}`);
        break;
      }

      case 'delete': {
        const [id] = args;
        const deleted = service.deleteTask(id);
        checkRecoveryNotice(service);
        console.log('Tarea eliminada correctamente:');
        console.log(`  ${formatTask(deleted)}`);
        break;
      }

      default:
        console.error(`Error: comando desconocido "${command}".`);
        printHelp();
        process.exitCode = 1;
    }
  } catch (error) {
    if (error instanceof ValidationError || error instanceof NotFoundError || error instanceof StorageError) {
      console.error(`Error [${error.code}]: ${error.message}`);
    } else {
      console.error(`Error inesperado: ${error.message}`);
    }
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = { main };
