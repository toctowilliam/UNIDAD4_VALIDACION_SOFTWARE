# Plan de Pruebas (Basado en ISO/IEC/IEEE 29119-2 y 29119-3)

## 1. Objetivo
Evaluar la adecuacion funcional, fiabilidad, eficiencia de desempeno y mantenibilidad del gestor de tareas en Node.js para emitir un dictamen fundamentado sobre su entrega.

## 2. Alcance
- **Incluido:** Operaciones CRUD (`add`, `list`, `get`, `status`, `delete`), validacion de entradas, persistencia en JSON, recuperacion ante corrupcion del archivo, mensajes de error en CLI y tiempos de respuesta locales.
- **Excluido:** Interfaz grafica web, autenticacion de usuarios, sincronizacion en la nube, concurrencia multiusuario y pruebas de estres con millones de registros.

## 3. Ambiente de prueba
- **Runtime:** Node.js v18 o superior (sin dependencias externas; se usa `node:test` nativo).
- **Sistema operativo:** Equipo local de desarrollo (completar version exacta en el informe al ejecutar).
- **Datos de prueba:** Directorios temporales aislados generados en cada prueba para asegurar reproducibilidad.

## 4. Riesgos identificados
1. Corrupcion del archivo JSON por ediciones manuales o cortes durante escritura.
2. Ingreso de datos fuera de rango o comandos incompletos por consola.
3. Escrituras simultaneas desde dos terminales al mismo archivo JSON (limitacion conocida de almacenamiento plano).

## 5. Roles y responsabilidades
Al tratarse de una auditoria academica individual, las funciones de ISO/IEC/IEEE 29119 se organizaron por etapas diferenciadas:
- **Planificacion y diseno:** Definicion de atributos ISO/IEC 25010, criterios y casos de prueba.
- **Desarrollo y correccion:** Implementacion modular y solucion de defectos encontrados.
- **Ejecucion y cierre:** Corrida de pruebas automatizadas y manuales, calculo de metricas y redaccion del dictamen.

## 6. Estrategia de pruebas
- Pruebas automatizadas de unidad e integracion sobre `TaskService`, `JsonStorage` y `validator` mediante `node --test` (8 casos: 4 positivos, 3 negativos/limite y 1 de recuperacion).
- Prueba manual en consola (`CP-09`) para validar mensajes de ayuda y codigos de salida ante uso incorrecto.
- Medicion tecnica automatizada (`CP-10`) mediante `node src/benchmark.js` para registrar tiempo promedio y P95.

## 7. Criterios de entrada, salida y aceptacion
- **Entrada:** Codigo modular operativo, casos de prueba documentados y entorno Node.js verificado.
- **Salida:** 100 % de casos planificados ejecutados, defectos registrados, reejecucion completada tras correcciones y evidencias guardadas.
- **Aceptacion:** 0 defectos criticos/altos abiertos, >= 80 % de casos aprobados, CRUD completo operativo, recuperacion JSON verificada y tiempos dentro del umbral fijado.
