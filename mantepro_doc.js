const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, PageNumber, PageBreak, BorderStyle,
  WidthType, ShadingType, LevelFormat, VerticalAlign, Header, Footer,
  TabStopType, TabStopPosition
} = require('docx');
const fs = require('fs');

// ─── helpers ────────────────────────────────────────────────────────────────
const CONTENT_W = 9360; // US Letter 1" margins

const border = { style: BorderStyle.SINGLE, size: 1, color: "AAAAAA" };
const borders = { top: border, bottom: border, left: border, right: border };
const headerBorder = { style: BorderStyle.SINGLE, size: 4, color: "1E3A5F" };
const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

const cellMargins = { top: 100, bottom: 100, left: 140, right: 140 };

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, bold: true })] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text, bold: true })] });
}
function h3(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text, bold: true })] });
}
function p(text, opts = {}) {
  return new Paragraph({ children: [new TextRun({ text, ...opts })] });
}
function pb() {
  return new Paragraph({ children: [new PageBreak()] });
}
function blank() {
  return new Paragraph({ children: [new TextRun("")] });
}
function bullet(text, ref = "bullet1") {
  return new Paragraph({
    numbering: { reference: ref, level: 0 },
    children: [new TextRun(text)]
  });
}
function numbered(text, ref = "numbered1") {
  return new Paragraph({
    numbering: { reference: ref, level: 0 },
    children: [new TextRun(text)]
  });
}
function centered(text, opts = {}) {
  return new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text, ...opts })] });
}

function tableRow(cells, isHeader = false) {
  return new TableRow({
    tableHeader: isHeader,
    children: cells.map(({ text, w, shade, bold }) =>
      new TableCell({
        borders,
        width: { size: w, type: WidthType.DXA },
        margins: cellMargins,
        shading: shade ? { fill: shade, type: ShadingType.CLEAR } : undefined,
        verticalAlign: VerticalAlign.CENTER,
        children: [new Paragraph({ children: [new TextRun({ text: text || "", bold: bold || isHeader, size: isHeader ? 20 : 19 })] })]
      })
    )
  });
}

function makeTable(headers, rows, colWidths) {
  const total = colWidths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      tableRow(headers.map((text, i) => ({ text, w: colWidths[i], shade: "1E3A5F", bold: true })), true),
      ...rows.map(row =>
        tableRow(row.map((text, i) => ({ text, w: colWidths[i] })))
      )
    ]
  });
}

// ─── numbering config ────────────────────────────────────────────────────────
const numbering = {
  config: [
    {
      reference: "bullet1",
      levels: [{
        level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } }
      }]
    },
    {
      reference: "bullet2",
      levels: [{
        level: 0, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 900, hanging: 360 } } }
      }]
    },
    {
      reference: "numbered1",
      levels: [{
        level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } }
      }]
    }
  ]
};

// ─── styles ─────────────────────────────────────────────────────────────────
const styles = {
  default: {
    document: { run: { font: "Arial", size: 22 } } // 11pt default
  },
  paragraphStyles: [
    {
      id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 30, bold: true, font: "Arial", color: "1E3A5F" },
      paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0 }
    },
    {
      id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 26, bold: true, font: "Arial", color: "2E6DA4" },
      paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 }
    },
    {
      id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 22, bold: true, font: "Arial", color: "333333" },
      paragraph: { spacing: { before: 180, after: 80 }, outlineLevel: 2 }
    }
  ]
};

// ═══════════════════════════════════════════════════════════════════════════
//  CONTENT
// ═══════════════════════════════════════════════════════════════════════════

const children = [

  // ── 1. PORTADA ──────────────────────────────────────────────────────────
  blank(),
  blank(),
  blank(),
  centered("UNIVERSIDAD NACIONAL AUTÓNOMA DE MÉXICO", { bold: true, size: 28, color: "1E3A5F" }),
  centered("FACULTAD DE ESTUDIOS SUPERIORES ARAGÓN", { bold: true, size: 26, color: "1E3A5F" }),
  blank(),
  blank(),
  centered("Vinculación Empresarial", { size: 24, italics: true, color: "555555" }),
  blank(),
  blank(),
  blank(),
  centered("MantePro", { bold: true, size: 56, color: "1E3A5F" }),
  centered("Sistema de Gestión Administrativa de Mantenimiento Institucional", { bold: true, size: 26, color: "2E6DA4" }),
  blank(),
  centered("Documento Integral de Proyecto", { size: 24, italics: true }),
  blank(),
  blank(),
  blank(),
  blank(),
  centered("Integrante:", { bold: true, size: 22 }),
  centered("Antonio Jair García Vargas", { size: 22 }),
  blank(),
  blank(),
  centered("Fecha de entrega:", { bold: true, size: 22 }),
  centered("29 de mayo de 2026", { size: 22 }),
  blank(),
  blank(),
  blank(),
  pb(),

  // ── 2. ÍNDICE ────────────────────────────────────────────────────────────
  h1("2. Índice"),
  p("A continuación se presentan las secciones que integran el presente documento."),
  blank(),
  ...([
    "1. Portada",
    "2. Índice",
    "3. Resumen Ejecutivo",
    "4. Introducción",
    "5. Planteamiento del Problema",
    "6. Objetivos",
    "7. Marco Teórico",
    "8. Alcance del Sistema",
    "9. Requerimientos del Sistema",
    "10. Casos de Uso",
    "11. Historias de Usuario",
    "12. Tecnologías Seleccionadas",
    "13. Arquitectura del Sistema",
    "14. Estructura del Proyecto y Distribución",
    "15. Uso de Contenedores y Despliegue",
    "16. Modelo de Base de Datos",
    "17. Estrategia de Control de Versiones",
    "20. Riesgos del Proyecto",
    "21. Conclusiones",
    "22. Referencias",
    "Extras: Matriz de Trazabilidad, Homologación de Tecnologías, Evidencias GitHub",
  ].map(t => numbered(t, "numbered1"))),
  pb(),

  // ── 3. RESUMEN EJECUTIVO ─────────────────────────────────────────────────
  h1("3. Resumen Ejecutivo"),
  p("La institución gestiona actualmente los reportes de mantenimiento de sus instalaciones de manera informal: sin un sistema centralizado, los reportes se pierden, no existe seguimiento ni métricas y la asignación de tareas es desorganizada."),
  blank(),
  p("MantePro es un sistema web desarrollado con Next.js 16, React 19, MySQL 8 y el ORM Prisma 6, que digitaliza el ciclo completo de gestión de incidencias de mantenimiento institucional. Permite registrar reportes con evaluación cuantitativa de inmuebles, asignar responsables, dar seguimiento por estados (PENDIENTE → EN_PROCESO → ATENDIDO) y consultar analíticas estratégicas en tiempo real."),
  blank(),
  p("El beneficio esperado es eliminar la pérdida de información, reducir los tiempos de atención, proporcionar métricas objetivas para la toma de decisiones y garantizar trazabilidad completa mediante una bitácora de auditoría. El alcance cubre tres módulos funcionales distribuidos entre tres equipos de desarrollo: Gestión de Reportes, Gestión Administrativa y Seguimiento, y Análisis y Gestión Estratégica."),
  pb(),

  // ── 4. INTRODUCCIÓN ──────────────────────────────────────────────────────
  h1("4. Introducción"),
  p("Las instituciones educativas administran una gran cantidad de instalaciones físicas —aulas, laboratorios, sanitarios, áreas comunes y edificios administrativos— cuyo mantenimiento constante es indispensable para garantizar condiciones óptimas de trabajo y estudio. La gestión eficiente de incidencias de mantenimiento es, por tanto, un proceso crítico que impacta directamente en la operación diaria."),
  blank(),
  p("En el contexto actual, la ausencia de un sistema formal de gestión provoca que los reportes se realicen de manera verbal o mediante canales no estructurados, lo que genera pérdida de información, falta de seguimiento y una asignación de responsabilidades ambigua. La digitalización de este proceso no solo resuelve la desorganización actual, sino que aporta un control administrativo robusto, trazabilidad completa y la posibilidad de generar indicadores de desempeño."),
  blank(),
  p("El presente documento describe el diseño, arquitectura, requerimientos y plan de desarrollo de MantePro, un sistema de gestión administrativa de mantenimiento institucional. El objetivo general del sistema es centralizar y automatizar el registro, seguimiento y análisis de los reportes de mantenimiento, mejorando la eficiencia operativa de la institución mediante tecnologías web modernas y contenedores Docker."),
  pb(),

  // ── 5. PLANTEAMIENTO DEL PROBLEMA ────────────────────────────────────────
  h1("5. Planteamiento del Problema"),
  h2("5.1 Situación actual"),
  p("Actualmente la institución gestiona los reportes de mantenimiento de forma completamente informal. No existe un canal oficial ni un sistema centralizado para registrar incidencias; los reportes se realizan de manera verbal, por mensajería instantánea o en papel, sin ningún tipo de normalización."),
  blank(),
  h2("5.2 Problemas detectados"),
  bullet("Pérdida de información: los reportes informales no quedan registrados, por lo que incidencias reportadas pueden quedar sin atender de manera indefinida."),
  bullet("Falta de seguimiento: no hay un mecanismo para conocer el estado de un reporte una vez enviado."),
  bullet("Ausencia de métricas: la institución carece de indicadores sobre tiempos de atención, frecuencia de incidencias por área o edificio, y eficiencia del personal técnico."),
  bullet("Falta de control administrativo: los administradores no disponen de una vista consolidada de las tareas pendientes ni de los responsables asignados."),
  bullet("Desorganización en la asignación de tareas: el personal técnico recibe instrucciones sin respaldo documental, lo que genera confusión y duplicación de esfuerzos."),
  blank(),
  h2("5.3 Impacto operativo y riesgos"),
  p("La situación descrita genera deterioro acelerado de las instalaciones por falta de atención oportuna, riesgo de incidentes que afecten a la comunidad universitaria, imposibilidad de planificar presupuestos de mantenimiento basados en datos reales y pérdida de credibilidad institucional ante la comunidad."),
  pb(),

  // ── 6. OBJETIVOS ─────────────────────────────────────────────────────────
  h1("6. Objetivos"),
  h2("6.1 Objetivo general"),
  p("Desarrollar e implementar MantePro, un sistema web de gestión administrativa de mantenimiento institucional, que centralice el registro, seguimiento y análisis de reportes de incidencias, garantizando trazabilidad, control de acceso por rol y generación de métricas estratégicas en tiempo real."),
  blank(),
  h2("6.2 Objetivos específicos"),
  numbered("Implementar un módulo de registro de reportes con formulario de inspección que evalúe el estado del inmueble mediante una escala cuantitativa (1–5) según la categoría del espacio (SALONES, SANITARIOS, ÁREAS_COMUNES), con borradores persistidos en localStorage."),
  numbered("Desarrollar un panel administrativo que permita cambiar el estado de los reportes, asignar responsables y áreas, registrar observaciones del técnico y mantener una bitácora de auditoría de cada acción realizada."),
  numbered("Construir una consola de analíticas exclusiva para el rol ADMIN con KPIs, gráficas de tendencia por día, distribución por área/edificio/tipo de espacio y tabla de eficiencia del personal."),
  numbered("Implementar un sistema de autenticación seguro basado en NextAuth v5 con tres roles (STAFF, ADMIN, TÉCNICO), control de acceso por rol en el menú lateral y revalidación en servidor, y visibilidad de reportes filtrada por área."),
  numbered("Contenerizar el sistema mediante Docker y Docker Compose con tres servicios (db, migrate, app) para garantizar un despliegue reproducible y portable en cualquier entorno."),
  numbered("Establecer una estrategia de control de versiones con Git y GitHub, usando una rama de integración Develop, merges por módulo y Pull Requests para asegurar la calidad del código."),
  numbered("Exportar datos de reportes y analíticas a formato Excel mediante la biblioteca xlsx, facilitando el análisis externo y la generación de informes administrativos."),
  pb(),

  // ── 7. MARCO TEÓRICO ─────────────────────────────────────────────────────
  h1("7. Marco Teórico"),
  h2("7.1 Sistemas de Información"),
  p("Un sistema de información es un conjunto de componentes interrelacionados que recopilan, procesan, almacenan y distribuyen información para apoyar la toma de decisiones y el control en una organización (Laudon & Laudon, 2020). MantePro es un sistema de información operativo y analítico orientado a la gestión del mantenimiento institucional."),
  blank(),
  h2("7.2 Sistemas Administrativos y Gestión de Incidencias"),
  p("La gestión de incidencias es el proceso mediante el cual una organización registra, categoriza, asigna, escala y resuelve eventos que interrumpen o degradan la calidad de un servicio. Estándares como ITIL v4 (Axelos, 2019) proponen un ciclo de vida de la incidencia con estados definidos, responsables claros y métricas de resolución, principios que MantePro adapta al contexto de mantenimiento físico institucional."),
  blank(),
  h2("7.3 Desarrollo Web Moderno"),
  p("Next.js es un framework de React que ofrece renderizado del lado del servidor (SSR), generación de páginas estáticas (SSG) y la arquitectura App Router basada en componentes de servidor, introducida en su versión 13 y consolidada en la versión 16 utilizada en este proyecto. React 19 introduce mejoras en la concurrencia y las acciones del servidor, reduciendo la necesidad de código boilerplate para operaciones asíncronas (Vercel, 2024)."),
  blank(),
  h2("7.4 Bases de Datos y ORM"),
  p("MySQL 8 es un sistema de gestión de bases de datos relacional ampliamente utilizado en entornos empresariales por su robustez, soporte de transacciones ACID y rendimiento en consultas complejas. Prisma 6 es un ORM (Object-Relational Mapper) de tipo seguro para Node.js y TypeScript que simplifica las interacciones con la base de datos mediante un esquema declarativo y un cliente generado automáticamente."),
  blank(),
  h2("7.5 Autenticación y Autorización"),
  p("NextAuth v5 (Auth.js) es una biblioteca de autenticación para aplicaciones Next.js que soporta múltiples proveedores (credenciales, OAuth) y estrategias de sesión (JWT, base de datos). El control de acceso basado en roles (RBAC, Role-Based Access Control) restringe el acceso a recursos del sistema según el rol asignado al usuario, reduciendo la superficie de ataque y garantizando la segregación de funciones."),
  blank(),
  h2("7.6 Control de Versiones con Git"),
  p("Git es un sistema de control de versiones distribuido que permite el trabajo paralelo mediante ramas. El flujo de trabajo utilizado en MantePro sigue una variante de Git Flow: una rama principal (main), una rama de integración (Develop) y ramas de características por módulo, integradas mediante Pull Requests revisados por el equipo."),
  blank(),
  h2("7.7 Contenedores y Docker"),
  p("Docker es una plataforma de contenedores que empaqueta una aplicación junto con sus dependencias en una imagen portable. Docker Compose permite definir y orquestar múltiples contenedores mediante un archivo de configuración YAML, facilitando el despliegue reproducible de entornos complejos con múltiples servicios interdependientes."),
  pb(),

  // ── 8. ALCANCE ───────────────────────────────────────────────────────────
  h1("8. Alcance del Sistema"),
  h2("8.1 Qué hará el sistema"),
  bullet("Registrar reportes de mantenimiento con formulario de inspección, flujo de ubicación en cascada (tipo → edificio → espacio) y evaluación cuantitativa del estado del inmueble por criterios según la categoría del espacio."),
  bullet("Persistir borradores de reportes en localStorage para evitar pérdida de datos por cierre accidental del navegador."),
  bullet("Gestionar el ciclo de vida de los reportes (PENDIENTE → EN_PROCESO → ATENDIDO), con asignación de responsable, área, fecha de resolución y observaciones del técnico."),
  bullet("Mantener una bitácora de auditoría (LogAccion) con el registro cronológico de cada cambio realizado sobre un reporte."),
  bullet("Controlar el acceso mediante tres roles (STAFF, ADMIN, TÉCNICO) con menú lateral filtrado por rol y revalidación en servidor."),
  bullet("Aplicar visibilidad de reportes por área: los usuarios no administradores solo visualizan los reportes de su área; el área 'General' solo visualiza los pendientes sin asignar."),
  bullet("Mostrar analíticas estratégicas (KPIs, tendencias, distribuciones, eficiencia) exclusivamente para el rol ADMIN, mediante gráficas Recharts."),
  bullet("Exportar datos a Excel mediante la biblioteca xlsx."),
  bullet("Desplegarse mediante Docker Compose con tres servicios: db, migrate y app."),
  blank(),
  h2("8.2 Qué NO hará el sistema"),
  bullet("No gestionará la carga o almacenamiento de imágenes adjuntas a los reportes (sin integración con Cloudinary ni almacenamiento de archivos)."),
  bullet("No implementará autenticación con Google OAuth 2.0 en esta versión (migración planeada pero no aplicada)."),
  bullet("No realizará integración con sistemas externos de RRHH, ERP ni sistemas de inventario."),
  bullet("No contará con notificaciones push ni alertas por correo electrónico en el alcance actual."),
  bullet("No gestionará contratos, licitaciones ni presupuestos de mantenimiento."),
  pb(),

  // ── 9. REQUERIMIENTOS ────────────────────────────────────────────────────
  h1("9. Requerimientos del Sistema"),
  h2("9.1 Requerimientos Funcionales"),
  makeTable(
    ["ID", "Módulo", "Descripción"],
    [
      ["RF-01", "Reportes", "El sistema debe permitir a usuarios STAFF crear reportes con flujo de ubicación en cascada (tipo de espacio → edificio → espacio específico)."],
      ["RF-02", "Reportes", "El formulario debe capturar el 'Estado del Inmueble' puntuando cada criterio en escala 1–5 (Crítico–Óptimo) según la categoría del espacio (SALONES, SANITARIOS, ÁREAS_COMUNES)."],
      ["RF-03", "Reportes", "El sistema debe persistir borradores de reportes en localStorage con la bandera isDraft = true."],
      ["RF-04", "Admin", "Los usuarios ADMIN y STAFF deben poder cambiar el estado de los reportes (PENDIENTE, EN_PROCESO, ATENDIDO)."],
      ["RF-05", "Admin", "El sistema debe permitir asignar un responsable (Personal) y un área a cada reporte."],
      ["RF-06", "Admin", "Cada cambio de estado, asignación u observación debe quedar registrado en la bitácora LogAccion."],
      ["RF-07", "Admin", "Los usuarios TÉCNICO deben poder registrar observaciones y la fecha de atención de los reportes asignados."],
      ["RF-08", "Analíticas", "El módulo de analíticas debe ser accesible exclusivamente para usuarios con rol ADMIN."],
      ["RF-09", "Analíticas", "La consola debe mostrar KPIs, tendencia por día, distribución por área/edificio/tipo de espacio y tabla de eficiencia."],
      ["RF-10", "Analíticas", "El sistema debe permitir exportar datos a formato Excel (.xlsx)."],
      ["RF-11", "Auth", "El sistema debe autenticar usuarios mediante credenciales (email + contraseña con hash bcrypt) y gestionar sesiones con JWT."],
      ["RF-12", "Auth", "El menú lateral debe filtrarse según el rol del usuario (Analíticas solo ADMIN; Personal solo ADMIN/STAFF)."],
      ["RF-13", "Auth", "Cada página protegida debe revalidar el rol del usuario en el servidor."],
      ["RF-14", "Visibilidad", "Los usuarios no administradores solo deben ver los reportes correspondientes a su área."],
      ["RF-15", "Visibilidad", "El área 'General' solo visualiza los reportes con estado PENDIENTE y sin área asignada."],
    ],
    [900, 1560, 6900]
  ),
  blank(),
  h2("9.2 Requerimientos No Funcionales"),
  makeTable(
    ["ID", "Categoría", "Descripción"],
    [
      ["RNF-01", "Rendimiento", "Las páginas deben cargar en menos de 3 segundos en condiciones normales de red."],
      ["RNF-02", "Seguridad", "Las contraseñas deben almacenarse con hash bcrypt; las sesiones deben gestionarse con JWT firmado."],
      ["RNF-03", "Usabilidad", "La interfaz debe seguir la identidad visual 'estación de control': tipografía Archivo + JetBrains Mono, acento cobalto, esquinas casi rectas."],
      ["RNF-04", "Usabilidad", "El sistema debe soportar tema claro y oscuro mediante next-themes."],
      ["RNF-05", "Mantenibilidad", "El código debe organizarse siguiendo la estructura App Router de Next.js con separación clara entre módulos."],
      ["RNF-06", "Portabilidad", "El sistema debe desplegarse en cualquier entorno mediante Docker y Docker Compose."],
      ["RNF-07", "Disponibilidad", "El entorno de contenedores debe garantizar que la base de datos esté disponible antes de iniciar la aplicación (health check)."],
      ["RNF-08", "Escalabilidad", "La imagen Docker debe compilarse en modo standalone para minimizar el tamaño del contenedor de producción."],
    ],
    [900, 1560, 6900]
  ),
  blank(),
  h2("9.3 Reglas de Negocio"),
  makeTable(
    ["ID", "Descripción"],
    [
      ["RN-01", "Un reporte solo puede avanzar en el flujo de estados: PENDIENTE → EN_PROCESO → ATENDIDO. No se permite retroceder."],
      ["RN-02", "La evaluación del inmueble se almacena en formato JSON con llaves definidas según la categoría del espacio (SALONES, SANITARIOS, ÁREAS_COMUNES) y valores entre 1 y 5."],
      ["RN-03", "Un reporte sin área asignada pertenece al área 'General' y solo es visible para administradores y usuarios del área General."],
      ["RN-04", "El rol TÉCNICO no puede crear reportes ni acceder al módulo de analíticas."],
      ["RN-05", "Toda acción significativa sobre un reporte (cambio de estado, asignación, observación) genera un registro en LogAccion con usuario, fecha y descripción."],
      ["RN-06", "Un borrador (isDraft = true) no aparece en las listas de reportes activos hasta ser enviado formalmente."],
    ],
    [900, 8460]
  ),
  pb(),

  // ── 10. CASOS DE USO ─────────────────────────────────────────────────────
  h1("10. Casos de Uso"),
  h2("10.1 Actores del sistema"),
  makeTable(
    ["Actor", "Descripción"],
    [
      ["STAFF", "Usuario operativo que crea reportes de incidencias y gestiona el personal de su área."],
      ["TÉCNICO", "Personal de mantenimiento que atiende los reportes asignados y registra observaciones."],
      ["ADMIN", "Administrador con acceso completo al sistema, incluyendo analíticas y gestión de usuarios."],
    ],
    [1800, 7560]
  ),
  blank(),
  h2("10.2 Descripción del diagrama general"),
  p("El sistema contempla los siguientes casos de uso principales, agrupados por actor:"),
  blank(),
  h3("STAFF"),
  bullet("CU-01: Iniciar sesión con credenciales."),
  bullet("CU-02: Crear reporte de mantenimiento con evaluación cuantitativa."),
  bullet("CU-03: Guardar borrador de reporte en localStorage."),
  bullet("CU-04: Consultar reportes de su área."),
  bullet("CU-05: Cambiar estado de un reporte (PENDIENTE → EN_PROCESO)."),
  bullet("CU-06: Gestionar personal (crear, editar, consultar)."),
  blank(),
  h3("TÉCNICO"),
  bullet("CU-07: Iniciar sesión con credenciales."),
  bullet("CU-08: Consultar reportes asignados a su área."),
  bullet("CU-09: Registrar observaciones y fecha de atención en un reporte."),
  bullet("CU-10: Cambiar estado de reporte asignado (EN_PROCESO → ATENDIDO)."),
  blank(),
  h3("ADMIN"),
  bullet("CU-11: Iniciar sesión con credenciales."),
  bullet("CU-12: Consultar todos los reportes del sistema."),
  bullet("CU-13: Asignar responsable (Personal) y área a un reporte."),
  bullet("CU-14: Cambiar el estado de cualquier reporte."),
  bullet("CU-15: Consultar la bitácora de auditoría (LogAccion) de un reporte."),
  bullet("CU-16: Acceder a la consola de analíticas (KPIs, gráficas, eficiencia)."),
  bullet("CU-17: Exportar datos a Excel."),
  bullet("CU-18: Gestionar usuarios y personal del sistema."),
  blank(),
  h2("10.3 Diagrama de casos de uso (Mermaid)"),
  p("Incluir el siguiente diagrama en el documento final:", { italics: true }),
  new Paragraph({
    children: [new TextRun({
      text:
`\`\`\`mermaid
flowchart LR
  STAFF -->|CU-01| Login
  STAFF -->|CU-02| CrearReporte
  STAFF -->|CU-03| GuardarBorrador
  STAFF -->|CU-04| ConsultarReportesArea
  STAFF -->|CU-05| CambiarEstado
  STAFF -->|CU-06| GestionarPersonal

  TECNICO -->|CU-07| Login
  TECNICO -->|CU-08| ConsultarAsignados
  TECNICO -->|CU-09| RegistrarObservacion
  TECNICO -->|CU-10| MarcarAtendido

  ADMIN -->|CU-11| Login
  ADMIN -->|CU-12| ConsultarTodos
  ADMIN -->|CU-13| AsignarResponsable
  ADMIN -->|CU-14| CambiarEstadoAdmin
  ADMIN -->|CU-15| VerBitacora
  ADMIN -->|CU-16| Analiticas
  ADMIN -->|CU-17| ExportarExcel
  ADMIN -->|CU-18| GestionarUsuarios
\`\`\``, font: "Courier New", size: 18
    })]
  }),
  pb(),

  // ── 11. HISTORIAS DE USUARIO ─────────────────────────────────────────────
  h1("11. Historias de Usuario"),
  makeTable(
    ["ID", "Rol", "Quiero...", "Para..."],
    [
      ["HU-01", "STAFF", "crear un reporte de mantenimiento indicando la ubicación exacta (tipo→edificio→espacio) y el estado del inmueble por criterios", "que la incidencia quede registrada de forma estandarizada y pueda ser atendida."],
      ["HU-02", "STAFF", "guardar un borrador del reporte", "no perder el avance si cierro el navegador accidentalmente."],
      ["HU-03", "STAFF", "ver solo los reportes de mi área", "no mezclar información de otras áreas y gestionar eficientemente mis incidencias."],
      ["HU-04", "STAFF", "gestionar el catálogo de personal", "mantener actualizada la lista de responsables disponibles para asignación."],
      ["HU-05", "TÉCNICO", "ver los reportes asignados a mi área", "priorizar y organizar mi trabajo de mantenimiento."],
      ["HU-06", "TÉCNICO", "registrar mis observaciones y la fecha de atención", "documentar el trabajo realizado y actualizar el estado del reporte."],
      ["HU-07", "ADMIN", "asignar un responsable y un área a cada reporte", "garantizar que cada incidencia tenga un responsable claro y un plazo de atención."],
      ["HU-08", "ADMIN", "ver la bitácora de auditoría de cada reporte", "conocer el historial completo de acciones y garantizar transparencia."],
      ["HU-09", "ADMIN", "acceder a la consola de analíticas con KPIs y gráficas", "tomar decisiones estratégicas basadas en datos sobre el desempeño del mantenimiento."],
      ["HU-10", "ADMIN", "exportar los datos a Excel", "compartir informes con dirección y realizar análisis externos."],
      ["HU-11", "ADMIN", "gestionar usuarios del sistema (crear, editar, asignar rol y área)", "mantener el control de acceso actualizado conforme a cambios organizacionales."],
    ],
    [700, 1000, 3700, 3960]
  ),
  pb(),

  // ── 12. TECNOLOGÍAS SELECCIONADAS ────────────────────────────────────────
  h1("12. Tecnologías Seleccionadas"),
  p("Versiones tomadas directamente de package.json (campo dependencies / devDependencies)."),
  blank(),
  makeTable(
    ["Tecnología", "Versión", "Categoría", "Justificación técnica"],
    [
      ["Next.js", "16.2.1", "Framework full-stack", "Unifica frontend y API REST en un solo proyecto; el App Router optimiza el renderizado con componentes de servidor y simplifica el manejo de rutas y middleware."],
      ["React / React DOM", "19.2.4", "UI Library", "Modelo de componentes declarativo, concurrencia mejorada y acciones de servidor nativas; ecosistema maduro con amplia comunidad de soporte."],
      ["MySQL", "8", "Base de datos", "RDBMS probado en entornos institucionales, con soporte completo de transacciones ACID, índices y consultas complejas; se eligió sobre PostgreSQL por familiaridad del equipo."],
      ["Prisma / @prisma/client", "6.19.2", "ORM", "Esquema declarativo con migraciones automáticas, cliente con tipos generados automáticamente (src/generated/prisma) y excelente integración con Next.js."],
      ["NextAuth (next-auth)", "5.0.0-beta.30", "Autenticación", "Solución lista para producción con soporte de credenciales, JWT y múltiples roles; integración nativa con el App Router. Usa @auth/prisma-adapter 2.11.1."],
      ["bcryptjs", "3.0.3", "Seguridad", "Hash de contraseñas para el proveedor de credenciales de NextAuth."],
      ["Tailwind CSS", "4 (@tailwindcss/postcss 4)", "Estilos", "Utilidades CSS de bajo nivel que aceleran el desarrollo de UI; compatible con el sistema de diseño 'estación de control' del proyecto."],
      ["radix-ui", "1.4.3", "Componentes UI", "Primitivas accesibles sin estilos (base de shadcn/ui); altamente personalizables, permiten mantener la identidad visual sin restricciones."],
      ["React Hook Form + @hookform/resolvers + Zod", "7.72.0 / 5.2.2 / 4.3.6", "Formularios y validación", "RHF minimiza re-renders en formularios complejos; Zod provee validación con tipado TypeScript end-to-end."],
      ["Zustand", "5.0.12", "Estado global", "Solución ligera para gestionar el estado del borrador del reporte persistido en localStorage, sin la complejidad de Redux."],
      ["Recharts", "3.8.1", "Visualización", "Biblioteca de gráficas basada en React y D3; API declarativa adecuada para KPIs y tendencias."],
      ["xlsx", "0.18.5", "Exportación", "Genera archivos Excel para los reportes administrativos."],
      ["lucide-react", "1.7.0", "Iconografía", "Set de iconos SVG usado en la navegación y la UI."],
      ["next-themes", "0.4.6", "Tema", "Gestión de tema claro/oscuro."],
      ["date-fns", "4.1.0", "Utilidades de fecha", "Formateo y manipulación de fechas de reportes."],
      ["cloudinary", "2.9.0", "Imágenes (dependencia presente)", "Instalada en el proyecto; el alcance documentado no contempla aún la carga de imágenes en producción."],
      ["clsx 2.1.1 / tailwind-merge 3.5.0 / class-variance-authority 0.7.1 / tw-animate-css 1.4.0", "—", "Utilidades de estilos", "Composición condicional de clases, fusión de clases Tailwind, variantes de componentes y animaciones."],
      ["react-day-picker", "9.14.0", "Componentes UI", "Selector de fechas para filtros y formularios."],
      ["TypeScript / ESLint / Prettier / tsx", "5 / 9 (eslint-config-next 16.2.1) / 3.8.3 / 4.21.0", "Tooling (devDependencies)", "Tipado estático, linting, formato y ejecución de scripts TS (seed)."],
      ["Docker + Docker Compose", "—", "Contenedores", "Reproducibilidad del entorno; imagen standalone de Next.js para minimizar el contenedor final."],
      ["Git + GitHub", "—", "Control de versiones", "Flujo colaborativo por ramas y revisión vía Pull Requests."],
    ],
    [1900, 1500, 1700, 4260]
  ),
  pb(),

  // ── 13. ARQUITECTURA ─────────────────────────────────────────────────────
  h1("13. Arquitectura del Sistema"),
  h2("13.1 Modelo cliente-servidor"),
  p("MantePro implementa una arquitectura cliente-servidor de tres capas dentro de un único repositorio Next.js 16 App Router:"),
  blank(),
  bullet("Capa de presentación: componentes React 19 que se renderizan en el servidor (RSC) o en el cliente según la naturaleza interactiva del componente. Tailwind CSS 4 y shadcn/ui gestionan los estilos."),
  bullet("Capa de aplicación: rutas API REST definidas en src/app/api mediante Route Handlers de Next.js. NextAuth v5 intercepta las rutas protegidas mediante middleware."),
  bullet("Capa de datos: MySQL 8 accedida a través de Prisma 6. El cliente Prisma se genera en src/generated/prisma y se instancia como un singleton en el servidor."),
  blank(),
  h2("13.2 Diagrama de arquitectura (Mermaid)"),
  p("Incluir el siguiente diagrama:", { italics: true }),
  new Paragraph({
    children: [new TextRun({
      text:
`\`\`\`mermaid
graph TD
  Browser["Navegador (React 19 / Tailwind)"]
  NextServer["Next.js 16 App Router\n(RSC + Route Handlers)"]
  NextAuth["NextAuth v5\n(JWT / Credenciales)"]
  Prisma["Prisma 6 ORM"]
  MySQL["MySQL 8"]

  Browser -->|HTTP/HTTPS| NextServer
  NextServer --> NextAuth
  NextServer --> Prisma
  Prisma --> MySQL

  subgraph Docker Compose
    MySQL
    NextServer
  end
\`\`\``, font: "Courier New", size: 18
    })]
  }),
  blank(),
  h2("13.3 Route groups y módulos"),
  makeTable(
    ["Route Group / Ruta", "Módulo", "Acceso"],
    [
      ["(auth)/login", "Autenticación", "Público"],
      ["(dashboard)/dashboard", "Panel Principal (stats)", "STAFF, ADMIN, TÉCNICO"],
      ["(dashboard)/reportes  ·  reportes/nuevo  ·  reportes/[id]", "Gestión de Reportes", "Autenticado (visibilidad por área)"],
      ["(dashboard)/edificios", "Edificios y Espacios", "STAFF, ADMIN, TÉCNICO"],
      ["(dashboard)/personal", "Gestión de Personal", "STAFF, ADMIN"],
      ["(dashboard)/analiticas", "Análisis Estratégico", "ADMIN"],
      ["api/auth/[...nextauth]", "Handlers NextAuth", "Interno"],
      ["api/reportes  ·  api/reportes/[id]", "API de Reportes (GET, POST, PATCH, DELETE)", "Autenticado"],
      ["api/espacios · api/grupos · api/tipos-espacio · api/areas (+ [id])", "Catálogos de ubicación y áreas", "Autenticado"],
      ["api/personal (+ [id])  ·  api/usuarios (+ [id])", "Gestión de personal y usuarios", "STAFF, ADMIN"],
      ["api/stats", "KPIs del panel principal", "Autenticado"],
      ["api/analiticas", "API Analíticas", "ADMIN"],
    ],
    [3700, 3100, 2560]
  ),
  pb(),

  // ── 14. ESTRUCTURA DEL PROYECTO ──────────────────────────────────────────
  h1("14. Estructura del Proyecto y Distribución"),
  h2("14.1 Organización de carpetas"),
  new Paragraph({
    children: [new TextRun({
      text:
`mantepro/
├── prisma/
│   ├── schema.prisma          # Esquema de la base de datos
│   └── seed.ts                # Datos iniciales
├── src/
│   ├── app/
│   │   ├── api/               # Route Handlers (API REST)
│   │   │   ├── auth/[...nextauth]/
│   │   │   ├── reportes/  ·  reportes/[id]/
│   │   │   ├── espacios/ · grupos/ · tipos-espacio/ · areas/  (+ [id]/)
│   │   │   ├── personal/ · usuarios/  (+ [id]/)
│   │   │   ├── stats/
│   │   │   └── analiticas/
│   │   ├── (auth)/            # Rutas públicas
│   │   │   └── login/
│   │   └── (dashboard)/       # Rutas protegidas por rol
│   │       ├── dashboard/
│   │       ├── reportes/  ·  reportes/nuevo/  ·  reportes/[id]/
│   │       ├── edificios/
│   │       ├── personal/
│   │       ├── analiticas/
│   │       └── layout.tsx     # Sidebar + gating por rol
│   ├── components/            # UI (ui/, layout/Sidebar.tsx, …)
│   ├── generated/prisma/      # Cliente Prisma generado
│   ├── lib/                   # auth.ts, prisma.ts, validations/, normalizar.ts
│   └── store/                 # useReporteFormStore.ts (Zustand)
├── auth.config.ts
├── middleware.ts              # Protección de rutas
├── docker-compose.yml
├── Dockerfile
└── package.json`, font: "Courier New", size: 18
    })]
  }),
  blank(),
  h2("14.2 Distribución de módulos por equipo"),
  makeTable(
    ["Equipo", "Módulo", "Rutas / Componentes principales"],
    [
      ["Equipo 1", "Gestión de Reportes", "src/app/(dashboard)/reportes (nuevo, [id]), src/app/api/reportes, catálogos (espacios/grupos/tipos-espacio), store/useReporteFormStore.ts, cascada de ubicación, evaluación 1–5."],
      ["Equipo 2", "Gestión Administrativa y Seguimiento", "src/app/api/reportes/[id] (PATCH/DELETE), src/app/(dashboard)/personal, api/personal, api/usuarios, api/areas, edificios; cambio de estado, asignación, bitácora LogAccion, observaciones del técnico."],
      ["Equipo 3", "Análisis y Gestión Estratégica", "src/app/(dashboard)/analiticas, src/app/api/analiticas, src/app/api/stats, KPIs Recharts, exportación xlsx, consola ADMIN."],
    ],
    [1400, 2300, 5660]
  ),
  pb(),

  // ── 15. DOCKER ───────────────────────────────────────────────────────────
  h1("15. Uso de Contenedores y Despliegue"),
  h2("15.1 Servicios Docker Compose"),
  p("El archivo docker-compose.yml define tres servicios que se ejecutan en orden de dependencia:"),
  blank(),
  makeTable(
    ["Servicio", "Imagen base", "Función", "Dependencias"],
    [
      ["db", "mysql:8", "Levanta la base de datos MySQL 8 con las variables de entorno de conexión (MYSQL_ROOT_PASSWORD, MYSQL_DATABASE). Expone el puerto 3306 internamente.", "Ninguna"],
      ["migrate", "Node.js (imagen del proyecto)", "Ejecuta prisma db push para crear las tablas según el esquema y luego carga el seed con datos iniciales. Termina automáticamente tras completar la migración.", "db (health check)"],
      ["app", "Imagen standalone Next.js", "Sirve la aplicación Next.js 16 en modo producción. Se conecta a la base de datos mediante DATABASE_URL. Expone el puerto 3000.", "migrate"],
    ],
    [1200, 1600, 4400, 2160]
  ),
  blank(),
  h2("15.2 Dockerfile multi-stage"),
  p("El Dockerfile implementa un build multi-stage para optimizar el tamaño de la imagen final:"),
  bullet("Etapa deps: instala solo las dependencias de producción (npm ci --omit=dev)."),
  bullet("Etapa builder: compila la aplicación Next.js con output: 'standalone', generando una carpeta .next/standalone con el servidor mínimo necesario."),
  bullet("Etapa runner: imagen final basada en Node.js Alpine; copia únicamente .next/standalone y los archivos estáticos, reduciendo significativamente el tamaño de la imagen."),
  blank(),
  h2("15.3 Flujo de despliegue"),
  numbered("Ejecutar docker compose up --build."),
  numbered("Docker Compose levanta el servicio db y espera el health check de MySQL."),
  numbered("Una vez disponible la base de datos, el servicio migrate ejecuta prisma db push y el seed, luego termina."),
  numbered("El servicio app inicia Next.js en modo standalone; la aplicación queda disponible en http://localhost:3000."),
  pb(),

  // ── 16. MODELO DE BASE DE DATOS ──────────────────────────────────────────
  h1("16. Modelo de Base de Datos"),
  h2("16.1 Descripción de entidades"),
  makeTable(
    ["Entidad", "Campos clave", "Descripción"],
    [
      ["Reporte", "id (Int, autoincrement), fechaCreacion, fechaInspeccion, nombreSolicitante, tipoUbicacion, idEspacio, descripcion, estado (EstadoReporte), areaResponsable (String), observaciones, fechaAtencion, fechaResolucion, evaluacion (Json?), isDraft, creadoPorId, personalResponsableId", "Entidad central. evaluacion almacena JSON con puntuaciones 1–5 por criterio según la categoría. El área se guarda como texto en areaResponsable (no FK). Índices en estado, tipoUbicacion y fechaCreacion."],
      ["User", "id (cuid), name?, email (unique), emailVerified?, image?, password?, role (Role @default STAFF), areaId?, createdAt, updatedAt", "Usuario del sistema con rol y área asignada (FK a Area). Relación con Account, Session y reportes (creadoPor)."],
      ["Personal", "id (Int), nombre, nombreNorm (unique), createdAt, areaId?, rol (Role?)", "Responsable asignable a un reporte (relación ReportePersonalResponsable). nombreNorm normaliza el nombre para unicidad."],
      ["Area", "id (Int), nombre (unique), activo", "Área organizacional. Relacionada con User, Personal y LogAccion."],
      ["Grupo", "id (Int), nombre, activo", "Edificio o agrupación de espacios."],
      ["Espacio", "id (Int), espacio, piso?, activo, idGrupo, idTipoEspacio", "Ubicación física específica; pertenece a un Grupo y a un TipoEspacio."],
      ["TipoEspacio", "id (Int), nombre, categoriaEvaluacion (SALONES|SANITARIOS|AREAS_COMUNES), activo", "Tipo de espacio que determina los criterios de evaluación del inmueble."],
      ["LogAccion", "id (Int), createdAt, usuarioLogin, usuarioReal?, accion, detalle?, ip?, dispositivo?, areaId?, reporteId?", "Bitácora de auditoría: registra acción, usuario, IP y dispositivo. FK opcional a Area y Reporte."],
      ["Account / Session / VerificationToken", "Estándar NextAuth (Prisma Adapter)", "Modelos del adaptador NextAuth para cuentas OAuth, sesiones y tokens de verificación."],
    ],
    [1500, 3300, 4560]
  ),
  blank(),
  h2("16.2 Diagrama ER (Mermaid)"),
  p("Incluir el siguiente diagrama:", { italics: true }),
  new Paragraph({
    children: [new TextRun({
      text:
`\`\`\`mermaid
erDiagram
  User {
    string   id PK
    string   email UK
    string   password
    Role     role
    int      areaId FK
  }
  Account {
    string id PK
    string userId FK
    string provider
  }
  Session {
    string id PK
    string sessionToken UK
    string userId FK
  }
  Area {
    int     id PK
    string  nombre UK
    boolean activo
  }
  Personal {
    int    id PK
    string nombre
    string nombreNorm UK
    int    areaId FK
    Role   rol
  }
  Grupo {
    int     id PK
    string  nombre
    boolean activo
  }
  TipoEspacio {
    int                 id PK
    string              nombre
    CategoriaEvaluacion categoriaEvaluacion
    boolean             activo
  }
  Espacio {
    int     id PK
    string  espacio
    string  piso
    int     idGrupo FK
    int     idTipoEspacio FK
  }
  Reporte {
    int           id PK
    EstadoReporte estado
    string        tipoUbicacion
    int           idEspacio FK
    string        areaResponsable
    json          evaluacion
    boolean       isDraft
    string        creadoPorId FK
    int           personalResponsableId FK
  }
  LogAccion {
    int      id PK
    string   accion
    int      areaId FK
    int      reporteId FK
  }

  User        ||--o{ Account     : "tiene"
  User        ||--o{ Session     : "tiene"
  User        ||--o{ Reporte     : "crea (creadoPor)"
  Area        ||--o{ User        : "agrupa"
  Area        ||--o{ Personal    : "agrupa"
  Area        ||--o{ LogAccion   : "registra"
  Personal    ||--o{ Reporte     : "responsable"
  Grupo       ||--o{ Espacio     : "contiene"
  TipoEspacio ||--o{ Espacio     : "clasifica"
  Espacio     ||--o{ Reporte     : "ubica"
  Reporte     ||--o{ LogAccion   : "audita"
\`\`\``, font: "Courier New", size: 18
    })]
  }),
  blank(),
  h2("16.3 Campo evaluacion JSON"),
  p("El campo evaluacion de la entidad Reporte almacena un objeto JSON cuya estructura varía según la categoría del espacio:"),
  makeTable(
    ["Categoría", "Ejemplo de estructura JSON"],
    [
      ["SALONES", '{ "iluminacion": 4, "ventilacion": 3, "mobiliario": 5, "pisos": 2, "paredes": 4 }'],
      ["SANITARIOS", '{ "limpieza": 3, "instalacionHidraulica": 2, "puertas": 4, "iluminacion": 5 }'],
      ["AREAS_COMUNES", '{ "iluminacion": 4, "pisos": 3, "jardineria": 5, "mobiliarioExterno": 2 }'],
    ],
    [2000, 7360]
  ),
  pb(),

  // ── 17. CONTROL DE VERSIONES ─────────────────────────────────────────────
  h1("17. Estrategia de Control de Versiones"),
  h2("17.1 Estructura de ramas"),
  makeTable(
    ["Rama", "Propósito"],
    [
      ["main", "Código estable listo para producción. Solo recibe merges desde Develop tras revisión."],
      ["Develop", "Rama de integración. Todos los módulos se integran aquí antes de pasar a main."],
      ["feature/modulo-reportes", "Desarrollo del Módulo de Gestión de Reportes (Equipo 1)."],
      ["feature/modulo-admin", "Desarrollo del Módulo Administrativo (Equipo 2)."],
      ["feature/modulo-analiticas", "Desarrollo del Módulo de Analíticas (Equipo 3)."],
    ],
    [3000, 6360]
  ),
  blank(),
  h2("17.2 Flujo de trabajo"),
  numbered("Cada equipo trabaja en su rama feature correspondiente."),
  numbered("Al completar un módulo o una funcionalidad significativa, se abre un Pull Request hacia Develop."),
  numbered("El PR es revisado por al menos un integrante de otro equipo antes de hacer merge."),
  numbered("Los commits siguen el formato convencional: feat:, fix:, refactor:, docs:, chore:."),
  numbered("Periodicamente se hace merge de Develop hacia main cuando la integración es estable."),
  pb(),

  // ── 20. RIESGOS ──────────────────────────────────────────────────────────
  h1("20. Riesgos del Proyecto"),
  makeTable(
    ["ID", "Tipo", "Descripción", "Probabilidad", "Impacto", "Mitigación"],
    [
      ["R-01", "Técnico", "Conflictos de merge entre módulos al integrar en Develop.", "Media", "Alto", "Revisión de PR obligatoria; comunicación constante entre equipos para alinear interfaces de API."],
      ["R-02", "Técnico", "Incompatibilidad de versiones entre Next.js 16, React 19 y dependencias.", "Baja", "Alto", "Fijar versiones en package.json; probar en Docker antes de cada integración."],
      ["R-03", "Técnico", "Pérdida del borrador del reporte por bugs en localStorage o Zustand.", "Baja", "Medio", "Pruebas unitarias del store Zustand; validar persistencia en varios navegadores."],
      ["R-04", "Técnico", "Rendimiento lento en consultas de analíticas sobre grandes volúmenes de datos.", "Media", "Medio", "Agregar índices en MySQL sobre campos de filtrado frecuente (estado, areaId, fecha)."],
      ["R-05", "Organizacional", "Retrasos en entregas de módulos por falta de coordinación del equipo.", "Media", "Alto", "Definir sprints cortos de 1–2 semanas con entregables claros; revisiones semanales de avance."],
      ["R-06", "Organizacional", "Cambios en los requerimientos durante el desarrollo.", "Media", "Medio", "Congelar el alcance base; documentar cualquier cambio mediante un control de cambios formal."],
      ["R-07", "Seguridad", "Exposición de variables de entorno sensibles en el repositorio.", "Baja", "Alto", "Usar archivo .env excluido de Git (.gitignore); documentar variables en .env.example."],
    ],
    [700, 1200, 2600, 1100, 900, 2860]
  ),
  pb(),

  // ── 21. CONCLUSIONES ─────────────────────────────────────────────────────
  h1("21. Conclusiones"),
  p("MantePro representa una solución integral a la problemática de gestión informal del mantenimiento institucional. Al digitalizar el ciclo completo de las incidencias —desde el registro evaluativo hasta la resolución y el análisis estratégico— eliminamos la pérdida de información, establecemos responsabilidades claras y proporcionamos métricas objetivas para la toma de decisiones administrativas."),
  blank(),
  p("El uso de tecnologías modernas como Next.js 16 con App Router, React 19, MySQL 8 con Prisma 6 y Docker Compose no solo garantiza un sistema robusto y mantenible, sino que también representa una experiencia de aprendizaje significativa en el desarrollo de software de nivel productivo. La arquitectura de contenedores asegura que el sistema sea reproducible en cualquier entorno, eliminando el problema clásico de 'funciona en mi máquina'."),
  blank(),
  p("La implementación del control de acceso por rol (RBAC) con tres niveles diferenciados (STAFF, TÉCNICO, ADMIN) y la visibilidad de reportes por área garantizan la seguridad y la privacidad de la información institucional. La bitácora de auditoría proporciona trazabilidad completa, aspecto fundamental en entornos institucionales donde la rendición de cuentas es prioritaria."),
  blank(),
  p("Como aprendizajes esperados destacamos el dominio de arquitecturas full-stack modernas, el trabajo colaborativo con Git y Pull Requests, el diseño de esquemas de base de datos relacionales con campos semiestructurados (JSON), y la contenerización de aplicaciones para despliegue en producción."),
  pb(),

  // ── 22. REFERENCIAS ──────────────────────────────────────────────────────
  h1("22. Referencias"),
  p("Axelos. (2019). ITIL Foundation: ITIL 4 Edition. The Stationery Office."),
  blank(),
  p("Laudon, K. C., & Laudon, J. P. (2020). Management Information Systems: Managing the Digital Firm (16th ed.). Pearson."),
  blank(),
  p("Prisma. (2024). Prisma ORM Documentation (v6). https://www.prisma.io/docs"),
  blank(),
  p("Vercel. (2024). Next.js 15 Documentation. https://nextjs.org/docs"),
  blank(),
  p("Auth.js. (2024). NextAuth.js v5 Documentation. https://authjs.dev"),
  blank(),
  p("Docker Inc. (2024). Docker Documentation. https://docs.docker.com"),
  blank(),
  p("GitHub. (2024). GitHub Docs — Pull Requests. https://docs.github.com/en/pull-requests"),
  blank(),
  p("Tailwind Labs. (2024). Tailwind CSS v4 Documentation. https://tailwindcss.com/docs"),
  pb(),

  // ── EXTRAS ───────────────────────────────────────────────────────────────
  h1("Extras Recomendados"),
  blank(),
  h2("A. Matriz de Trazabilidad"),
  p("La columna 'Archivo(s) reales' referencia las rutas verificadas en el código fuente del proyecto."),
  blank(),
  makeTable(
    ["Requerimiento", "CU / HU", "Archivo(s) reales"],
    [
      ["RF-01 – Flujo cascada ubicación", "CU-02 / HU-01", "src/app/(dashboard)/reportes/nuevo/page.tsx · src/app/api/espacios/route.ts · api/grupos/route.ts · api/tipos-espacio/route.ts"],
      ["RF-02 – Evaluación 1–5 por categoría", "CU-02 / HU-01", "src/app/(dashboard)/reportes/nuevo/page.tsx · src/app/api/reportes/route.ts (POST) · prisma/schema.prisma (Reporte.evaluacion Json)"],
      ["RF-03 – Borrador localStorage", "CU-03 / HU-02", "src/store/useReporteFormStore.ts · campo isDraft en src/app/api/reportes/route.ts"],
      ["RF-04 – Cambio de estado", "CU-05, CU-10, CU-14 / HU-07", "src/app/api/reportes/[id]/route.ts (PATCH) · src/app/(dashboard)/reportes/[id]/page.tsx"],
      ["RF-05 – Asignación responsable/área", "CU-13 / HU-07", "src/app/api/reportes/[id]/route.ts (PATCH) · src/app/api/personal/route.ts · api/areas/route.ts"],
      ["RF-06 – Bitácora LogAccion", "CU-15 / HU-08", "src/app/api/reportes/[id]/route.ts (escritura en LogAccion) · prisma/schema.prisma (LogAccion)"],
      ["RF-07 – Observaciones técnico", "CU-09 / HU-06", "src/app/api/reportes/[id]/route.ts (PATCH: observaciones, fechaAtencion)"],
      ["RF-08/09 – Consola analíticas ADMIN", "CU-16 / HU-09", "src/app/(dashboard)/analiticas/page.tsx · src/app/api/analiticas/route.ts · api/stats/route.ts"],
      ["RF-10 – Exportar Excel", "CU-17 / HU-10", "src/app/(dashboard)/analiticas/page.tsx (xlsx 0.18.5)"],
      ["RF-11/12/13 – Autenticación y roles", "CU-01, CU-07, CU-11 / HU-11", "src/lib/auth.ts · auth.config.ts · middleware.ts · src/app/api/auth/[...nextauth]/route.ts · src/app/api/usuarios/route.ts"],
      ["RF-12 – Menú filtrado por rol", "— / HU-11", "src/components/layout/Sidebar.tsx · src/app/(dashboard)/layout.tsx"],
      ["RF-14/15 – Visibilidad por área", "CU-04, CU-08, CU-12 / HU-03", "src/app/api/reportes/route.ts (GET: filtro por area del usuario)"],
    ],
    [3000, 2100, 4260]
  ),
  blank(),
  h2("B. Tabla de Homologación de Tecnologías"),
  makeTable(
    ["Tecnología usada", "Alternativa considerada", "Razón de elección"],
    [
      ["MySQL 8", "PostgreSQL", "Familiaridad del equipo; funcionalidad suficiente para el modelo relacional del proyecto."],
      ["Prisma 6", "TypeORM / Drizzle", "API más intuitiva, migraciones automáticas y tipado TypeScript superior."],
      ["NextAuth v5", "Clerk / Auth0", "Solución open source sin costos de servicio externo; control total del flujo de autenticación."],
      ["Zustand", "Redux / Context API", "Menor boilerplate y curva de aprendizaje más baja para el estado del borrador."],
      ["Recharts", "Chart.js / Victory", "Integración nativa con React; API declarativa y fácil personalización con Tailwind."],
      ["Docker Compose", "Kubernetes", "Suficiente para el alcance del proyecto; menor complejidad operativa."],
    ],
    [2400, 2400, 4560]
  ),
  blank(),
  h2("C. Evidencias de GitHub (qué capturas incluir)"),
  bullet("Pantalla del repositorio en GitHub mostrando las ramas main, Develop y las ramas feature/ de cada módulo."),
  bullet("Listado de Pull Requests cerrados con sus títulos descriptivos, autores y revisores."),
  bullet("Historial de commits de la rama Develop mostrando la secuencia de integración por módulo."),
  bullet("Vista de un PR abierto con comentarios de revisión de código entre integrantes del equipo."),
  bullet("Archivo docker-compose.yml visible en el repositorio como evidencia de la estrategia de despliegue."),
  bullet("Pantalla del Actions de GitHub (si se configuró CI) mostrando el estado de los pipelines."),
];

// ═══════════════════════════════════════════════════════════════════════════
//  BUILD DOCUMENT
// ═══════════════════════════════════════════════════════════════════════════

const doc = new Document({
  numbering,
  styles,
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1260, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({
        children: [
          new Paragraph({
            border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "1E3A5F", space: 4 } },
            children: [
              new TextRun({ text: "MantePro — Sistema de Gestión Administrativa de Mantenimiento Institucional", size: 18, color: "1E3A5F" }),
              new TextRun({ text: "\t", size: 18 }),
              new TextRun({ text: "MantePro", size: 18, color: "1E3A5F" })
            ],
            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }]
          })
        ]
      })
    },
    footers: {
      default: new Footer({
        children: [
          new Paragraph({
            border: { top: { style: BorderStyle.SINGLE, size: 4, color: "1E3A5F", space: 4 } },
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: "UNAM FES Aragón — Vinculación Empresarial — 2026", size: 16, color: "888888" })]
          })
        ]
      })
    },
    children
  }]
});

Packer.toBuffer(doc).then(buffer => {
  const out = require('path').join(__dirname, 'MantePro_Documento_Integral.docx');
  fs.writeFileSync(out, buffer);
  console.log('Documento generado correctamente en', out);
});
