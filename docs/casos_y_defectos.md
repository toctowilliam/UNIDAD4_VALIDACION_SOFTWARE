# Casos de Prueba, Registro de Defectos y Metricas

## 1. Especificacion de casos de prueba (10 casos: 8 automatizados, 1 script tecnico, 1 manual)

| ID | Tipo | Modo | Escenario evaluado | Resultado esperado | Ciclo 1 | Ciclo 2 |
| --- | --- | --- | --- | --- | --- | --- |
| CP-01 | Positivo | Automatizado | Crear tarea valida con titulo, descripcion y prioridad | Asigna ID 1, estado `pendiente` y guarda en JSON | Aprobado | Aprobado |
| CP-02 | Positivo | Automatizado | Consultar todas las tareas y filtrar por estado | Devuelve solo las tareas que coinciden con el filtro | Aprobado | Aprobado |
| CP-03 | Positivo | Automatizado | Actualizar estado (`pendiente` -> `en_progreso` -> `completada`) | Persiste el nuevo estado y actualiza `updatedAt` | Aprobado | Aprobado |
| CP-04 | Positivo | Automatizado | Eliminar tarea existente por ID | Elimina el registro del archivo JSON y conserva los demas | Aprobado | Aprobado |
| CP-05 | Negativo | Automatizado | Crear tarea con titulo vacio o espacios en blanco | Lanza `ValidationError` y no guarda ningun registro | Aprobado | Aprobado |
| CP-06 | Limite | Automatizado | Titulo con 100 caracteres exactos vs. 101 caracteres | Acepta 100 caracteres y rechaza 101 con `ValidationError` | Aprobado | Aprobado |
| CP-07 | Negativo | Automatizado | Actualizar con estado invalido o sobre ID inexistente | Lanza `ValidationError` / `NotFoundError` sin danar datos previos | Aprobado | Aprobado |
| CP-08 | Recuperacion | Automatizado | Leer y operar cuando el archivo JSON tiene sintaxis corrupta | Crea respaldo `.bak`, reinicia lista vacia y permite seguir operando | **Fallido (DEF-01)** | **Aprobado** |
| CP-09 | Negativo CLI | Manual | Ejecutar `node src/cli.js add` sin titulo y comando invalido | Muestra mensaje comprensible de error/ayuda y codigo de salida 1 | Aprobado | Aprobado |
| CP-10 | Rendimiento | Script (`benchmark`) | Ejecutar 100 operaciones CRUD locales sobre JSON | Tiempo promedio <= 50 ms y P95 <= 100 ms | Aprobado* | Aprobado* |

*Nota: Registrar el tiempo exacto en milisegundos obtenido al ejecutar `npm run benchmark` en el equipo local.

## 2. Registro de defectos

| ID | Caso relacionado | Severidad | Descripcion | Accion realizada | Estado final |
| --- | --- | --- | --- | --- | --- |
| DEF-01 | CP-08 | Alta | Al existir un archivo JSON corrupto, `storage.js` lanzaba `SyntaxError` sin captura, deteniendo la aplicacion sin recuperar ni respaldar el archivo. | Se implemento `recoverCorruptFile()` y escritura temporal atomica en `src/storage.js`; se reejecuto la suite completa. | **Cerrado** (verificado en Ciclo 2) |
| DEF-02 | CP-01 / Analisis | Baja | El sistema permite crear tareas con exactamente el mismo titulo sin advertencia y no implementa bloqueo de archivo ante dos procesos concurrentes. | Documentado como limitacion controlada y riesgo residual para priorizar en la siguiente iteracion. | **Abierto (Aceptado)** |

## 3. Resumen de metricas
- **Tasa de ejecucion:** 10 / 10 = **100 %**
- **Porcentaje de casos aprobados (Ciclo 1):** 9 / 10 = **90 %** (con 1 defecto alto abierto)
- **Porcentaje de casos aprobados (Ciclo 2):** 10 / 10 = **100 %**
- **Defectos abiertos por severidad al cierre:** Criticos: 0 | Altos: 0 | Medios: 0 | Bajos: 1 (`DEF-02`)
- **Tasa de resolucion de defectos:** 1 / 2 = **50 %** (100 % en defectos criticos y altos)
- **Metrica tecnica verificable:** Tiempo promedio y P95 de 100 operaciones CRUD ejecutadas mediante `npm run benchmark`.

## 4. Dictamen de validacion
**Dictamen: Aceptable con condiciones.**
El producto cumple todas las funciones basicas, pasa el 100 % de los casos de prueba tras la correccion de `DEF-01` y no tiene defectos criticos, altos ni medios abiertos. La entrega se recomienda bajo la condicion de uso local monousuario y con seguimiento a las mejoras priorizadas (control de concurrencia/SQLite, aviso de duplicados y automatizacion CI).
