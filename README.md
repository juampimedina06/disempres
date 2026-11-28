# disempres — Design Studio

Herramienta web **local-first** para definir, centralizar y solidificar todas las decisiones de diseño de una **Marca**, **Web** o **App** en un solo lugar, sin dispersar definiciones entre documentos, notas y sitios de inspiración.

## ¿Para qué sirve?

Al diseñar un producto digital o una identidad visual desde cero, suele ser difícil mantener coherencia entre el tono de marca, la paleta de color, la tipografía, los patrones de UX, los flujos por rol y las referencias visuales. **disempres** reúne todo ese proceso en un estudio interactivo con vistas previas en vivo y genera especificaciones listas para compartir con equipos de diseño, desarrolladores o agentes de IA.

## Módulos principales

1. **Brief y Alcance**
   - Selección de alcance combinable (`Marca`, `Web`, `App`).
   - Visión del producto, propuesta de valor, público objetivo, diferenciadores, restricciones y nivel de accesibilidad objetivo (`WCAG AA` o `WCAG AAA`).
   - Gestor de roles de usuario que alimenta automáticamente el constructor de flujos.
   - Templates iniciales por rubro: **General**, **Movilidad y Conserjería** (con roles *Pasajero* y *Conductor*), **SaaS B2B**, **Fintech y Billeteras** y **E-commerce Editorial**.

2. **Identidad y Dirección de Arte**
   - **Personalidad y Microcopy**: Ejes bipolares de tono, arquetipo, reglas de comunicación y banco de microcopy (CTAs, estados de carga, vacío, espera, cancelación, error y confirmación) con vista previa interactiva.
   - **Logotipo e Isotipo**: Carga local de archivos SVG/PNG con previsualización sobre fondo claro, fondo oscuro y versión monocromática, además de reglas de área de respeto y tamaño mínimo.
   - **Paleta de Color y WCAG**: 14 tokens semánticos independientes para Modo Claro y Modo Oscuro, matriz automática de contraste **WCAG 2.1** (`AA`/`AAA`) y tarjeta de interfaz en vivo.
   - **Tipografía y Escala**: Selector de Google Fonts (carga dinámica en vivo), escala tipográfica modular y demostración interactiva de cifras tabulares (`tabular-nums`) para precios y temporizadores.
   - **Geometría y Superficies**: Radios de borde, niveles de elevación/sombras y desenfoque tipo *glassmorphism* con vista previa en tiempo real.
   - **Iconografía y Estilo Visual**: Estilo de íconos (trazo fino, regular, sólido, duotono), grosor de trazo, dirección fotográfica/ilustrativa y notas de estilo de mapas.

3. **Patrones UX y Plataforma**
   - Definición de navegación, reglas de *overlays* (bottom sheets, modales, pantalla completa y teclado), estados del sistema (skeletons, empty states, recuperación de errores), feedback/háptica, chat y mapas en vivo.
   - Especificaciones técnicas condicionales según el alcance activo: **Web** (breakpoints, grilla, hover, navegadores) y **Mobile** (HIG/Material 3, tamaño mínimo táctil 44/48px con referencia visual, *safe areas*, zona del pulgar y gestos nativos).

4. **Flujos y Pantallas por Rol**
   - Organización de flujos y pantallas clave por cada rol del proyecto.
   - Edición de propósito, elementos clave, estados de pantalla (`Carga`, `Vacío`, `Error`, `Éxito`, `Sin conexión`), reordenamiento y estado de madurez (`Pendiente`, `Definida`, `Validada`).

5. **Hub de Referencias**
   - Directorio curado con plataformas clave (Mobbin, Dribbble, Behance, Awwwards, Godly, etc.) y apps de referencia por rubro (movilidad, lujo/conserjería, fintech, SaaS, e-commerce).
   - Guardado en un clic hacia las referencias propias del proyecto, etiquetadas por módulo y con notas.

6. **Design Bible y Exportación**
   - Documento visual consolidado imprimible a **PDF**.
   - Exportación y copia en un clic en tres formatos:
     - **Markdown (`.md`)** estructurado y listo para usar como contexto/spec en IA o documentación.
     - **CSS Tokens (`.css`)** con variables `:root` y `[data-theme="dark"]`.
     - **Backup JSON (`.json`)** re-importable para respaldar o migrar proyectos.

## Arquitectura y stack

- **Frontend**: React 19, TypeScript (modo estricto), Vite 7, Tailwind CSS v4, Lucide React.
- **Persistencia**: 100% **local-first** en `localStorage` (`design-studio.projects.v1`) con soporte multi-proyecto e importación/exportación JSON. No requiere base de datos ni configuración de backend.
- **Testing**: Vitest (pruebas unitarias sobre motor de contraste WCAG, cálculo de completitud, templates, exportadores y utilidades de marca).

## Cómo ejecutarlo localmente

### Requisitos
- Node.js 20+ y npm

### Instalación y uso

```bash
npm install
npm run dev
```

Abre `http://localhost:5173/` en tu navegador.

### Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo local con Vite |
| `npm run typecheck` | Verifica tipos con TypeScript (`tsc --noEmit`) |
| `npm test` | Ejecuta la suite de pruebas unitarias con Vitest |
| `npm run build` | Compila la aplicación para producción en `dist/` |
| `npm run preview` | Previsualiza el build de producción localmente |

## Estructura del proyecto

```text
src/
├── components/        # Shell de la app, barra lateral, modal de proyectos y primitivas UI
├── data/              # Templates por rubro y directorio curado de referencias
├── modules/           # Los 6 módulos del estudio (Brief, Brand, UX, Flows, References, Bible)
├── store/             # Store local-first multi-proyecto en localStorage
├── types/             # Esquema de dominio en TypeScript
└── utils/             # Motor de contraste WCAG, completitud, exportadores y tests
```
