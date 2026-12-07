# Gestor de Tareas (CLI) — Auditoria de Calidad Unidad 4

Aplicacion modular de gestion de tareas en **Node.js** con persistencia en archivo **JSON**, desarrollada y auditada aplicando **ISO/IEC 25010** (calidad del producto) e **ISO/IEC/IEEE 29119** (procesos, pruebas y documentacion).

## Requisitos
- Node.js **v18 o superior** (no requiere instalar paquetes externos; utiliza modulos nativos de Node.js y `node:test`).

## Estructura del proyecto
```text
├── src/
│   ├── validator.js      # Validacion de entradas y errores de validacion
│   ├── storage.js        # Persistencia JSON, escritura atomica y recuperacion ante corrupcion
│   ├── taskService.js    # Logica CRUD de tareas
│   ├── cli.js            # Interfaz por linea de comandos
│   └── benchmark.js      # Medicion tecnica de tiempos promedio y P95 (CP-10)
├── tests/
│   └── taskService.test.js  # Suite automatizada con 8 casos (CP-01 a CP-08)
├── docs/
│   ├── matriz_calidad.md    # Atributos ISO/IEC 25010, criterios y matriz de trazabilidad
│   ├── plan_pruebas.md      # Plan de pruebas segun ISO/IEC/IEEE 29119
│   ├── casos_y_defectos.md  # Casos de prueba, registro de defectos y metricas
│   └── evidencias/          # Evidencias de ejecucion
├── package.json
└── README.md
```

## Uso por consola (CLI)
```bash
# Ver ayuda
node src/cli.js help

# Crear tareas
node src/cli.js add "Preparar informe U4" "Revisar matriz y conclusiones" alta
node src/cli.js add "Subir repositorio a GitHub" "Verificar commits" media

# Listar tareas (todas o filtradas por estado)
node src/cli.js list
node src/cli.js list pendiente

# Consultar una tarea por ID
node src/cli.js get 1

# Cambiar estado (pendiente | en_progreso | completada)
node src/cli.js status 1 en_progreso
node src/cli.js status 1 completada

# Eliminar una tarea
node src/cli.js delete 2
```

## Ejecucion de pruebas y medicion tecnica
```bash
# Ejecutar los 8 casos automatizados (CP-01 a CP-08)
npm test

# Ejecutar prueba manual de errores en CLI (CP-09)
node src/cli.js add
node src/cli.js comando_invalido

# Ejecutar medicion tecnica de rendimiento (CP-10)
npm run benchmark
```

## Dictamen de validacion
El producto obtuvo el dictamen **«Aceptable con condiciones»** tras corregir `DEF-01` (recuperacion ante archivo JSON corrupto) y verificar el 100 % de los casos planificados en la reejecucion, manteniendo documentado `DEF-02` (severidad baja) y la restriccion de uso monousuario local.
