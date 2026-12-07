# Matriz de Calidad y Trazabilidad (ISO/IEC 25010)

## 1. Usuarios, funciones y riesgos
- **Usuarios objetivo:** Estudiantes o integrantes de un equipo pequeno que registran y actualizan pendientes locales desde la terminal.
- **Funciones principales:** Crear tareas, listarlas con o sin filtro por estado, consultar por ID, actualizar estado (`pendiente`, `en_progreso`, `completada`) y eliminar registros con persistencia en archivo JSON.
- **Riesgos principales:** Perdida de datos por corrupcion del JSON, ingreso de datos invalidos (titulos vacios, muy largos o estados inexistentes), fallos no controlados en consola y degradacion de escritura al crecer el archivo.

## 2. Criterios de aceptacion (fijados antes de probar)
> Nota: Los umbrales definidos abajo son criterios didacticos propios del contexto de esta auditoria, no obligaciones rigidas de las normas ISO.

1. 100 % de las operaciones basicas CRUD cubiertas con pruebas ejecutables.
2. Cero defectos criticos o altos abiertos al finalizar la validacion.
3. Al menos 80 % de los casos de prueba planificados en estado aprobado.
4. Recuperacion controlada ante archivo JSON corrupto (creacion de respaldo sin cierre abrupto).
5. Tiempo promedio <= 50 ms y percentil 95 (P95) <= 100 ms en un lote de 100 operaciones locales.

## 3. Matriz de trazabilidad

| ID | Necesidad de calidad | Atributo ISO/IEC 25010 | Requisito verificable | Metrica / criterio | Metodo de prueba | Evidencia | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- |
| REQ-01 | Gestionar tareas completas sin errores de logica | Adecuacion funcional | Permitir crear, consultar, filtrar, cambiar estado y eliminar tareas guardando en JSON | 100 % de casos positivos aprobados (4/4) | Pruebas automatizadas (`CP-01` a `CP-04`) | Salida de `npm test` y archivo `tareas.json` | Cumple |
| REQ-02 | Evitar registros invalidos o estados incoherentes | Adecuacion funcional / Fiabilidad | Rechazar titulos vacios, titulos > 100 caracteres, estados invalidos e IDs inexistentes | 100 % de casos negativos y limite aprobados (3/3) | Pruebas automatizadas (`CP-05` a `CP-07`) | Salida de `npm test` | Cumple |
| REQ-03 | Mantener estabilidad frente a datos danados | Fiabilidad (Tolerancia a fallos y recuperacion) | Respaldar archivo JSON corrupto y reiniciar almacenamiento limpio sin cerrar el programa | Caso de recuperacion aprobado (1/1) y respaldo `.bak` generado | Prueba automatizada (`CP-08`) con reejecucion | Salida de `npm test` (Ciclo 1 fallo, Ciclo 2 aprobado) | Cumple tras correccion de DEF-01 |
| REQ-04 | Responder con agilidad en uso local diario | Eficiencia de desempeno | Ejecutar lote de 100 operaciones CRUD con persistencia JSON en tiempos controlados | Promedio <= 50 ms y P95 <= 100 ms | Script automatizado (`CP-10` / `npm run benchmark`) | Registro de consola de `benchmark.js` | Verificar en ejecucion local |
| REQ-05 | Facilitar cambios, pruebas y manejo claro en consola | Mantenibilidad (Modularidad y capacidad de prueba) | Separar validacion, almacenamiento, logica y CLI en modulos independientes con mensajes claros | >= 5 pruebas automatizadas ejecutables y manejo de errores en CLI (`CP-09`) | Revision estructural + prueba manual CLI (`CP-09`) | Estructura de `src/`, `tests/` y captura CLI | Cumple con condicion menor (DEF-02) |
