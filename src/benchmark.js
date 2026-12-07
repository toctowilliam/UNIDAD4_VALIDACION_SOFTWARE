'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { JsonStorage } = require('./storage');
const { TaskService } = require('./taskService');

const AVG_THRESHOLD_MS = 50;
const P95_THRESHOLD_MS = 100;

function runBenchmark() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gestor-tareas-bench-'));
  const tempFile = path.join(tempDir, 'bench_tareas.json');
  const service = new TaskService(new JsonStorage(tempFile));

  const durations = [];
  const createdIds = [];

  try {
    // 40 operaciones de creacion
    for (let i = 1; i <= 40; i += 1) {
      const start = performance.now();
      const task = service.createTask({
        title: `Tarea de prueba ${i}`,
        description: `Registro generado para medicion de rendimiento #${i}`,
        priority: i % 3 === 0 ? 'alta' : 'media'
      });
      durations.push(performance.now() - start);
      createdIds.push(task.id);
    }

    // 20 operaciones de consulta con y sin filtro
    for (let i = 0; i < 20; i += 1) {
      const start = performance.now();
      if (i % 2 === 0) {
        service.listTasks();
      } else {
        service.listTasks({ status: 'pendiente' });
      }
      durations.push(performance.now() - start);
    }

    // 20 operaciones de actualizacion de estado
    for (let i = 0; i < 20; i += 1) {
      const start = performance.now();
      service.updateTaskStatus(createdIds[i], i % 2 === 0 ? 'en_progreso' : 'completada');
      durations.push(performance.now() - start);
    }

    // 20 operaciones de eliminacion
    for (let i = 20; i < 40; i += 1) {
      const start = performance.now();
      service.deleteTask(createdIds[i]);
      durations.push(performance.now() - start);
    }

    const sorted = [...durations].sort((a, b) => a - b);
    const totalMs = durations.reduce((acc, val) => acc + val, 0);
    const avgMs = totalMs / durations.length;
    const minMs = sorted[0];
    const maxMs = sorted[sorted.length - 1];
    const p95Index = Math.ceil(0.95 * sorted.length) - 1;
    const p95Ms = sorted[p95Index];

    const passed = avgMs <= AVG_THRESHOLD_MS && p95Ms <= P95_THRESHOLD_MS;

    console.log('=== Medicion tecnica de rendimiento (CP-10) ===');
    console.log(`Entorno Node.js        : ${process.version} (${process.platform})`);
    console.log(`Operaciones ejecutadas : ${durations.length} (40 crear, 20 consultar, 20 actualizar, 20 eliminar)`);
    console.log(`Tiempo total           : ${totalMs.toFixed(2)} ms`);
    console.log(`Tiempo promedio        : ${avgMs.toFixed(2)} ms  (umbral <= ${AVG_THRESHOLD_MS} ms)`);
    console.log(`Percentil 95 (P95)     : ${p95Ms.toFixed(2)} ms  (umbral <= ${P95_THRESHOLD_MS} ms)`);
    console.log(`Minimo / Maximo        : ${minMs.toFixed(2)} ms / ${maxMs.toFixed(2)} ms`);
    console.log(`Resultado CP-10        : ${passed ? 'APROBADO' : 'NO APROBADO'}`);

    if (!passed) {
      process.exitCode = 1;
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

runBenchmark();
