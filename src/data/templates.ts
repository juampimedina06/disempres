import type {
  ColorPalette,
  DesignProject,
  ProjectScope,
  RoleFlow,
  SavedReference,
  ScreenSpec,
  TemplateId,
  UserRole,
} from "../types/design.ts";

export interface TemplateMetadata {
  id: TemplateId;
  title: string;
  description: string;
  recommendedScopes: ProjectScope[];
  badge: string;
  previewColors: [string, string, string];
}

export const TEMPLATE_METADATA: readonly TemplateMetadata[] = [
  {
    id: "general",
    title: "Sistema Base Editorial",
    description:
      "Estructura equilibrada para marcas y productos digitales versátiles con modo claro y oscuro listos para personalizar.",
    recommendedScopes: ["brand", "web", "app"],
    badge: "Base",
    previewColors: ["#0B0D12", "#4F46E5", "#F8FAFC"],
  },
  {
    id: "mobility",
    title: "Movilidad y Conserjería",
    description:
      "Sistema oscuro en obsidiana y oro champán pensado para traslados ejecutivos, mapas en vivo y flujos de Pasajero y Conductor.",
    recommendedScopes: ["brand", "app", "web"],
    badge: "Especializada",
    previewColors: ["#0A0B0E", "#C8A45D", "#F5F2EB"],
  },
  {
    id: "saas",
    title: "SaaS B2B y Productividad",
    description:
      "Arquitectura limpia de alta densidad informativa para aplicaciones web de gestión, analítica operativa y flujos por equipo.",
    recommendedScopes: ["brand", "web"],
    badge: "Web B2B",
    previewColors: ["#0F172A", "#2563EB", "#EFF6FF"],
  },
  {
    id: "fintech",
    title: "Fintech y Billetera Digital",
    description:
      "Sistema de alta confianza y legibilidad numérica estricta para cuentas, transferencias, verificación biométrica y saldos.",
    recommendedScopes: ["brand", "app", "web"],
    badge: "Finanzas",
    previewColors: ["#07110E", "#34D399", "#ECFDF5"],
  },
  {
    id: "ecommerce",
    title: "Comercio Editorial y Retail",
    description:
      "Dirección de arte cálida centrada en narrativa visual, catálogos curados, fichas de producto y checkout sin fricción.",
    recommendedScopes: ["brand", "web", "app"],
    badge: "Editorial",
    previewColors: ["#171412", "#E2A878", "#FAF7F2"],
  },
] as const;

let fallbackCounter = 0;

export function createEntityId(prefix: string): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return `${prefix}-${globalThis.crypto.randomUUID().slice(0, 8)}`;
  }
  fallbackCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${fallbackCounter.toString(36)}`;
}

function makeRole(name: string, description: string): UserRole {
  return {
    id: createEntityId("role"),
    name,
    description,
  };
}

function makeScreen(
  name: string,
  purpose: string,
  keyElements: string[],
  states: string[],
  status: ScreenSpec["status"] = "defined",
): ScreenSpec {
  return {
    id: createEntityId("scr"),
    name,
    purpose,
    keyElements,
    states,
    status,
  };
}

function makeFlow(
  role: UserRole,
  category: string,
  screens: ScreenSpec[],
): RoleFlow {
  return {
    id: createEntityId("flow"),
    roleId: role.id,
    roleName: role.name,
    category,
    screens,
  };
}

function makeSavedRef(
  title: string,
  url: string,
  category: string,
  sectionTag: SavedReference["sectionTag"],
  notes: string,
): SavedReference {
  return {
    id: createEntityId("sref"),
    title,
    url,
    category,
    sectionTag,
    notes,
  };
}

interface PalettePreset {
  light: ColorPalette;
  dark: ColorPalette;
}

const GENERAL_PALETTE: PalettePreset = {
  light: {
    primary: "#4338CA",
    primaryForeground: "#FFFFFF",
    secondary: "#0F172A",
    accent: "#0284C7",
    background: "#FFFFFF",
    surface: "#F8FAFC",
    surfaceElevated: "#FFFFFF",
    border: "#E2E8F0",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    success: "#047857",
    warning: "#B45309",
    error: "#B91C1C",
    info: "#0369A1",
  },
  dark: {
    primary: "#818CF8",
    primaryForeground: "#0B0D12",
    secondary: "#1E293B",
    accent: "#38BDF8",
    background: "#0B0D12",
    surface: "#131720",
    surfaceElevated: "#1C2230",
    border: "#252D3F",
    textPrimary: "#F8FAFC",
    textSecondary: "#94A3B8",
    success: "#34D399",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#38BDF8",
  },
};

const MOBILITY_PALETTE: PalettePreset = {
  light: {
    primary: "#85631E",
    primaryForeground: "#FFFFFF",
    secondary: "#14171F",
    accent: "#1E3A5F",
    background: "#FAF8F4",
    surface: "#F2EFE9",
    surfaceElevated: "#FFFFFF",
    border: "#DDD6C8",
    textPrimary: "#14171F",
    textSecondary: "#4A4E5A",
    success: "#166534",
    warning: "#9A5B13",
    error: "#991B1B",
    info: "#1E40AF",
  },
  dark: {
    primary: "#C8A45D",
    primaryForeground: "#0A0B0E",
    secondary: "#1F2430",
    accent: "#E2C98A",
    background: "#0A0B0E",
    surface: "#12141A",
    surfaceElevated: "#1B1F29",
    border: "#2A303E",
    textPrimary: "#F5F2EB",
    textSecondary: "#A3AAB8",
    success: "#4ADE80",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#60A5FA",
  },
};

const SAAS_PALETTE: PalettePreset = {
  light: {
    primary: "#1D4ED8",
    primaryForeground: "#FFFFFF",
    secondary: "#1E293B",
    accent: "#0F766E",
    background: "#FFFFFF",
    surface: "#F8FAFC",
    surfaceElevated: "#FFFFFF",
    border: "#E2E8F0",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    success: "#047857",
    warning: "#B45309",
    error: "#B91C1C",
    info: "#1D4ED8",
  },
  dark: {
    primary: "#60A5FA",
    primaryForeground: "#090D16",
    secondary: "#1E293B",
    accent: "#2DD4BF",
    background: "#090D16",
    surface: "#111827",
    surfaceElevated: "#192234",
    border: "#273247",
    textPrimary: "#F8FAFC",
    textSecondary: "#94A3B8",
    success: "#34D399",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#60A5FA",
  },
};

const FINTECH_PALETTE: PalettePreset = {
  light: {
    primary: "#047857",
    primaryForeground: "#FFFFFF",
    secondary: "#0F172A",
    accent: "#0284C7",
    background: "#F9FBFA",
    surface: "#F1F5F3",
    surfaceElevated: "#FFFFFF",
    border: "#D9E2DD",
    textPrimary: "#0C1814",
    textSecondary: "#41524B",
    success: "#047857",
    warning: "#B45309",
    error: "#B91C1C",
    info: "#0369A1",
  },
  dark: {
    primary: "#34D399",
    primaryForeground: "#061812",
    secondary: "#15251F",
    accent: "#38BDF8",
    background: "#07110E",
    surface: "#0E1A15",
    surfaceElevated: "#15261F",
    border: "#223A30",
    textPrimary: "#F0FDF7",
    textSecondary: "#98B2A6",
    success: "#34D399",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#38BDF8",
  },
};

const ECOMMERCE_PALETTE: PalettePreset = {
  light: {
    primary: "#1C1917",
    primaryForeground: "#FAF7F2",
    secondary: "#78350F",
    accent: "#9A3412",
    background: "#FAF7F2",
    surface: "#F3EDE4",
    surfaceElevated: "#FFFFFF",
    border: "#E5DDD0",
    textPrimary: "#1C1917",
    textSecondary: "#57534E",
    success: "#166534",
    warning: "#9A5B13",
    error: "#991B1B",
    info: "#1E40AF",
  },
  dark: {
    primary: "#E2A878",
    primaryForeground: "#171412",
    secondary: "#2E2723",
    accent: "#F3C7A1",
    background: "#12100E",
    surface: "#1B1815",
    surfaceElevated: "#25211D",
    border: "#36302A",
    textPrimary: "#FAF7F2",
    textSecondary: "#B0A89F",
    success: "#4ADE80",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#60A5FA",
  },
};

function buildGeneralProject(
  name: string,
  scopes: ProjectScope[],
  timestamp: string,
): DesignProject {
  const userRole = makeRole(
    "Usuario Final",
    "Persona que utiliza el producto principal para completar sus tareas cotidianas con rapidez y claridad.",
  );
  const adminRole = makeRole(
    "Administrador",
    "Responsable de configurar permisos, supervisar métricas operativas y mantener el catálogo del sistema.",
  );

  return {
    id: createEntityId("proj"),
    name,
    tagline: "Sistema digital claro, modular y accesible para marca y producto",
    templateId: "general",
    scopes,
    createdAt: timestamp,
    updatedAt: timestamp,
    brief: {
      vision:
        "Unificar identidad visual, experiencia de usuario y tokens técnicos en un lenguaje coherente que escale entre canales digitales.",
      targetAudience:
        "Personas digitales habituadas a interfaces limpias que valoran respuestas inmediatas, lectura cómoda y procesos sin pasos innecesarios.",
      valueProposition:
        "Cada interacción transmite orden, previsibilidad y cuidado editorial desde el primer contacto hasta la tarea recurrente.",
      accessibilityTarget: "AA",
      differentiators:
        "Jerarquía tipográfica disciplinada, contrastes verificados en ambos temas y microcopy directo sin tecnicismos innecesarios.",
      constraints:
        "Mantener compatibilidad con navegadores modernos y dispositivos móviles de gama media con cargas ligeras.",
      roles: [userRole, adminRole],
    },
    brand: {
      personality: {
        formalCasual: 42,
        luxuryAccessible: 55,
        editorialUtilitarian: 48,
        calmEnergetic: 38,
        archetype: "Arquitecto Preciso",
        voiceTone:
          "Claro, sereno y resolutivo. Habla en español neutro, evita exageraciones comerciales y orienta siempre al siguiente paso.",
        doList: [
          "Usar verbos de acción concretos en botones y encabezados",
          "Explicar la causa y la solución en mensajes de error",
          "Mantener coherencia terminológica entre web y aplicación móvil",
        ],
        dontList: [
          "Evitar jerga técnica interna o códigos de error crudos",
          "No usar signos de exclamación repetidos ni tono agresivo",
          "No ocultar costos, plazos ni condiciones relevantes",
        ],
      },
      microcopy: {
        primaryCta: "Continuar",
        secondaryCta: "Volver atrás",
        loadingState: "Cargando información...",
        emptyState: "Aún no hay elementos registrados en esta sección.",
        waitingState: "Procesando tu solicitud. Esto tomará unos segundos.",
        cancellationPrompt: "¿Deseas cancelar esta operación? Los cambios sin guardar se perderán.",
        errorGeneric: "No se pudo completar la acción. Inténtalo nuevamente en unos instantes.",
        successToast: "Cambios guardados correctamente.",
      },
      logo: {
        primaryLabel: `${name} — Logotipo Horizontal`,
        isotypeLabel: `${name} — Monograma / Isotipo`,
        primaryDataUrl: "",
        isotypeDataUrl: "",
        clearSpaceRule: "Mantener un margen libre equivalente a la altura de la letra inicial en los cuatro lados.",
        minSizePx: 28,
        monochromeRule: "En fondos oscuros usar blanco puro (#FFFFFF) o crema; en fondos claros usar tinta principal (#0F172A).",
        avoidRules: "No deformar proporciones, no aplicar sombras paralelas ni colocar sobre fondos con bajo contraste.",
      },
      colors: {
        defaultTheme: "system",
        light: GENERAL_PALETTE.light,
        dark: GENERAL_PALETTE.dark,
      },
      typography: {
        headingFont: "Plus Jakarta Sans",
        bodyFont: "Inter",
        monoFont: "JetBrains Mono",
        baseSizePx: 16,
        scaleRatio: 1.25,
        useTabularNums: true,
        headingWeight: 700,
        bodyLineHeight: 1.55,
        notes: "Emplear tracking ligeramente negativo (-0.02em) en titulares grandes y cifras tabulares en métricas y tablas.",
      },
      surfaces: {
        borderRadiusSm: 6,
        borderRadiusMd: 10,
        borderRadiusLg: 16,
        borderRadiusSheet: 22,
        elevationStyle: "subtle-border",
        useGlassBlur: false,
        blurIntensityPx: 10,
        notes: "Diferenciar planos principalmente mediante contraste tonal y bordes finos de 1px antes que sombras pesadas.",
      },
      iconography: {
        style: "regular-stroke",
        strokeWidthPx: 1.75,
        visualMedium: "minimal-abstract",
        mapStyleNotes: "Si se integran mapas o diagramas, mantener paleta desaturada para destacar los puntos de acción.",
        imageryGuidelines: "Fotografía nítida con iluminación natural equilibrada, encuadres despejados y sin filtros saturados.",
      },
    },
    uxPatterns: {
      navigationPattern:
        "Navegación lateral colapsable en escritorio y barra inferior de máximo 4 destinos en móvil.",
      overlayRules:
        "Diálogos centrados para confirmaciones críticas en escritorio; hojas inferiores deslizables en móvil para selectores.",
      loadingPattern:
        "Esqueletos estructurales que replican la geometría final; indicadores de progreso determinados cuando el proceso supere 2 segundos.",
      emptyStateRules:
        "Cada vista vacía incluye título descriptivo, breve explicación del valor y una acción primaria clara.",
      errorRecoveryRules:
        "Validación en línea al salir del campo y preservación íntegra de datos ingresados tras fallos de red.",
      feedbackAndHaptics:
        "Confirmación visual inmediata mediante estado de botón y avisos toast discretos no bloqueantes.",
      chatAndCommsRules:
        "Notificaciones agrupadas por prioridad; mensajes con marca temporal relativa y estado de entrega visible.",
      mapsAndLiveStateRules:
        "Indicadores de sincronización en vivo discretos y botón explícito de actualización si la conexión se interrumpe.",
    },
    platformSpecs: {
      web: {
        breakpoints: "sm: 640px · md: 768px · lg: 1024px · xl: 1280px · 2xl: 1440px",
        gridSystem: "Retícula de 12 columnas con medianil de 24px y ancho máximo de contenido de 1200px.",
        hoverCursorRules: "Cambios suaves de borde y elevación (150ms ease-out) con foco visible de 2px por teclado.",
        browserSupport: "Últimas 2 versiones de Chrome, Safari, Firefox y Edge.",
      },
      mobile: {
        osGuidelines: "Respetar Apple Human Interface Guidelines en iOS y Material Design 3 en Android.",
        minTouchTargetPx: 44,
        safeAreaRules: "Respetar env(safe-area-inset-top) y env(safe-area-inset-bottom) en encabezados y acciones fijas.",
        thumbZoneNotes: "Ubicar acciones principales dentro del tercio inferior de la pantalla.",
        nativeGestures: "Deslizar hacia atrás para regresar, deslizar hacia abajo para cerrar hojas modales y pull-to-refresh.",
      },
    },
    flows: [
      makeFlow(userRole, "Flujo Principal", [
        makeScreen(
          "Inicio y Resumen",
          "Presentar estado actual, accesos directos principales y actividad reciente.",
          ["Cabecera contextual", "Tarjetas de estado", "Acceso rápido principal"],
          ["Cargando", "Con datos", "Sin actividad", "Error de red"],
          "validated",
        ),
        makeScreen(
          "Detalle y Acción",
          "Permitir consultar información completa y ejecutar la acción clave sin abandonar el contexto.",
          ["Bloque resumen", "Acciones secundarias", "Barra de confirmación"],
          ["Lectura", "Edición", "Confirmación", "Guardado"],
          "defined",
        ),
      ]),
      makeFlow(adminRole, "Gestión y Control", [
        makeScreen(
          "Panel de Administración",
          "Supervisar registros, roles de acceso y estado operativo del sistema.",
          ["Filtros combinados", "Tabla ordenable", "Panel lateral de detalle"],
          ["Listado completo", "Sin resultados", "Selección múltiple"],
          "defined",
        ),
      ]),
    ],
    references: [
      makeSavedRef(
        "Mobbin",
        "https://mobbin.com",
        "Flujos Móviles y UX",
        "flows",
        "Referencia de arquitectura de pantallas y patrones de navegación.",
      ),
      makeSavedRef(
        "Godly",
        "https://godly.website",
        "Editorial y Marca Web",
        "brand",
        "Inspiración de composición tipográfica limpia para la presencia web.",
      ),
    ],
  };
}

function buildMobilityProject(
  name: string,
  scopes: ProjectScope[],
  timestamp: string,
): DesignProject {
  const passengerRole = makeRole(
    "Pasajero",
    "Cliente ejecutivo o particular que solicita traslados inmediatos o programados, personaliza su cabina y sigue la ruta en vivo.",
  );
  const driverRole = makeRole(
    "Conductor",
    "Chófer profesional que gestiona disponibilidad, recibe solicitudes asignadas, navega al punto de recogida y documenta cada etapa del servicio.",
  );

  return {
    id: createEntityId("proj"),
    name,
    tagline: "Movilidad privada de precisión con estándar de conserjería silenciosa",
    templateId: "mobility",
    scopes,
    createdAt: timestamp,
    updatedAt: timestamp,
    brief: {
      vision:
        "Convertir cada traslado urbano o de aeropuerto en una experiencia serena, predecible y puntual, eliminando el ruido visual típico de las apps de transporte masivo.",
      targetAudience:
        "Viajeros frecuentes, ejecutivos, hoteles boutique y clientes que priorizan puntualidad garantizada, privacidad y vehículos de alta gama.",
      valueProposition:
        "Asignación transparente con chóferes certificados, tarifas claras desde el inicio, preferencias de cabina guardadas y seguimiento en tiempo real sin fricción.",
      accessibilityTarget: "AA",
      differentiators:
        "Estética nocturna de alto contraste en obsidiana y oro champán, lectura instantánea de ETA en cifras tabulares y comunicación discreta integrada.",
      constraints:
        "Legibilidad garantizada bajo luz solar intensa y conducción nocturna; operación confiable en zonas de conectividad intermitente como estacionamientos o aeropuertos.",
      roles: [passengerRole, driverRole],
    },
    brand: {
      personality: {
        formalCasual: 24,
        luxuryAccessible: 18,
        editorialUtilitarian: 36,
        calmEnergetic: 22,
        archetype: "Conserje Ejecutivo",
        voiceTone:
          "Sereno, cortés y exacto. Transmite tranquilidad en todo momento, comunica tiempos verificables y evita urgencia artificial o lenguaje informal.",
        doList: [
          "Confirmar ubicaciones, horarios y datos del vehículo con precisión absoluta",
          "Ofrecer preferencias de cabina (silencio, temperatura, música) de forma discreta",
          "Usar cortesía profesional en cada notificación de llegada o espera",
        ],
        dontList: [
          "No emplear promociones estridentes ni insignias con cuenta regresiva agresiva",
          "No tutear de manera excesivamente informal ni usar emoticonos decorativos",
          "No mostrar cargos imprevistos al finalizar el trayecto",
        ],
      },
      microcopy: {
        primaryCta: "Confirmar traslado",
        secondaryCta: "Programar para después",
        loadingState: "Asignando unidad y verificando ruta óptima...",
        emptyState: "Aún no tienes traslados programados. Tu próximo destino aparecerá aquí.",
        waitingState: "Tu chófer ha llegado y aguarda en el punto de recogida acordado.",
        cancellationPrompt:
          "¿Deseas cancelar este traslado? Si el chófer ya está en camino podría aplicarse una tarifa de desplazamiento.",
        errorGeneric:
          "No pudimos confirmar tu solicitud en este momento. Verifica tu conexión o método de pago.",
        successToast: "Traslado confirmado. Hemos compartido los detalles de tu chófer.",
      },
      logo: {
        primaryLabel: `${name} — Logotipo Tipográfico`,
        isotypeLabel: `${name} — Emblema de Ruta`,
        primaryDataUrl: "",
        isotypeDataUrl: "",
        clearSpaceRule:
          "Área de respeto mínima igual al 50% de la altura del emblema alrededor de toda la marca.",
        minSizePx: 24,
        monochromeRule:
          "Sobre obsidiana utilizar oro champán (#C8A45D) o marfil (#F5F2EB); sobre papel claro utilizar tinta obsidiana (#14171F).",
        avoidRules:
          "No aplicar degradados metálicos brillantes, no inclinar el emblema ni reducir la legibilidad sobre mapas satelitales.",
      },
      colors: {
        defaultTheme: "dark",
        light: MOBILITY_PALETTE.light,
        dark: MOBILITY_PALETTE.dark,
      },
      typography: {
        headingFont: "Plus Jakarta Sans",
        bodyFont: "Inter",
        monoFont: "JetBrains Mono",
        baseSizePx: 16,
        scaleRatio: 1.25,
        useTabularNums: true,
        headingWeight: 600,
        bodyLineHeight: 1.5,
        notes:
          "Activar font-variant-numeric: tabular-nums de forma obligatoria en ETA, tarifas, matrículas, coordenadas y cronómetros de espera.",
      },
      surfaces: {
        borderRadiusSm: 6,
        borderRadiusMd: 12,
        borderRadiusLg: 18,
        borderRadiusSheet: 26,
        elevationStyle: "elevated",
        useGlassBlur: true,
        blurIntensityPx: 14,
        notes:
          "Las hojas inferiores y controles flotantes sobre el mapa utilizan fondo translúcido oscuro con desenfoque sutil y borde fino de 1px.",
      },
      iconography: {
        style: "thin-stroke",
        strokeWidthPx: 1.5,
        visualMedium: "editorial-photo",
        mapStyleNotes:
          "Mapa vectorial personalizado en tonos grafito y pizarra con arterias discretas, ruta activa en oro champán (#C8A45D) y pines minimalistas.",
        imageryGuidelines:
          "Fotografía sobria de vehículos limpios en ángulos arquitectónicos, iluminación nocturna controlada y retratos neutrales de chóferes.",
      },
    },
    uxPatterns: {
      navigationPattern:
        "Mapa persistente a pantalla completa con hoja inferior dinámica según fase del viaje; acceso lateral o pestañas breves para Reservas, Cuenta y Asistencia.",
      overlayRules:
        "Hoja inferior de tres alturas (compacta, media, expandida) para estados del viaje; modales centrados exclusivamente para confirmaciones de cancelación o pagos.",
      loadingPattern:
        "Animación radial serena en el pin de recogida durante la asignación y tarjetas esqueleto en historial y selectores de categoría.",
      emptyStateRules:
        "Mostrar accesos directos a destinos guardados (Casa, Oficina, Aeropuerto) y botón de reserva anticipada.",
      errorRecoveryRules:
        "Ante pérdida de GPS o cobertura, conservar el último estado válido con banda de aviso no intrusiva y opción de llamada directa.",
      feedbackAndHaptics:
        "Vibración táctil ligera al fijar punto en mapa; confirmación media al asignar chófer y al iniciar o finalizar el trayecto.",
      chatAndCommsRules:
        "Chat cifrado dentro del viaje con respuestas rápidas predefinidas ('Estoy en la puerta principal', 'Vuelo demorado') y enmascaramiento telefónico.",
      mapsAndLiveStateRules:
        "Interpolación suave de posición del vehículo cada 2s, orientación por rumbo real y botón de recentrado siempre visible sobre el mapa.",
    },
    platformSpecs: {
      web: {
        breakpoints: "sm: 640px · md: 768px · lg: 1024px · xl: 1280px",
        gridSystem: "Diseño dividido en portal de reservas corporativas: columna de formulario (420px) + mapa en vivo fluido.",
        hoverCursorRules: "Cursor pointer en tarjetas de flota y pines de mapa; transición sutil de borde dorado en foco.",
        browserSupport: "Chrome, Safari, Edge y Firefox en sus últimas dos versiones estables.",
      },
      mobile: {
        osGuidelines: "Cumplir íntegramente iOS HIG (Dynamic Island / Live Activities) y Android Material 3 (notificación persistente).",
        minTouchTargetPx: 48,
        safeAreaRules:
          "Mantener mapa de fondo de borde a borde, protegiendo botones flotantes y hojas inferiores con safe-area insets.",
        thumbZoneNotes:
          "Botón de confirmación, selección de vehículo y acciones de llamada/chat del conductor siempre accesibles con una mano.",
        nativeGestures:
          "Arrastre vertical de hoja inferior, pellizco/rotación fluida en mapa y deslizamiento horizontal seguro para finalizar viaje en app Conductor.",
      },
    },
    flows: [
      makeFlow(passengerRole, "Solicitud y Seguimiento de Traslado", [
        makeScreen(
          "Inicio y Mapa en Vivo",
          "Orientar al pasajero en su ubicación actual y permitir iniciar un traslado inmediato o programado en un toque.",
          [
            "Mapa nocturno en vivo",
            "Campo de búsqueda de destino",
            "Accesos rápidos (Aeropuerto, Favoritos)",
            "Selector Inmediato / Programado",
          ],
          ["GPS activo", "Permiso de ubicación pendiente", "Sin conexión"],
          "validated",
        ),
        makeScreen(
          "Selección de Ruta y Categoría",
          "Comparar niveles de flota (Ejecutivo, Primera Clase, Van) con tarifa fija y ETA tabular.",
          [
            "Trazo de ruta en mapa",
            "Tarjetas comparativas de flota",
            "Tarifa cerrada y desglose",
            "Método de pago activo",
          ],
          ["Calculando tarifa", "Flota disponible", "Alta demanda / Reserva sugerida"],
          "validated",
        ),
        makeScreen(
          "Confirmación y Preferencias de Cabina",
          "Permitir ajustar temperatura, nivel de conversación, número de vuelo o notas de recogida antes de confirmar.",
          [
            "Resumen de origen y destino",
            "Controles de ambiente de cabina",
            "Campo de nota al chófer",
            "CTA Confirmar traslado",
          ],
          ["Edición", "Validando pago", "Confirmado"],
          "defined",
        ),
        makeScreen(
          "Búsqueda y Asignación de Chófer",
          "Comunicar avance real de asignación manteniendo tranquilidad visual y opción clara de cancelación.",
          [
            "Pulso de búsqueda en mapa",
            "Estado de asignación paso a paso",
            "Botón secundario de cancelar",
          ],
          ["Buscando chófer cercano", "Chófer asignado", "Sin unidades inmediatas"],
          "defined",
        ),
        makeScreen(
          "Viaje en Curso y Chat",
          "Mostrar datos del vehículo, matrícula, tiempo restante tabular y canal directo con el chófer o conserjería.",
          [
            "Tarjeta de chófer y matrícula",
            "Cronómetro de llegada o tiempo restante",
            "Chat con respuestas rápidas y llamada enmascarada",
            "Botón de seguridad / compartir ruta",
          ],
          ["Chófer en camino", "Chófer esperando", "En trayecto", "Desvío o tráfico"],
          "validated",
        ),
        makeScreen(
          "Resumen, Recibo y Calificación",
          "Cerrar el servicio con transparencia total de cobro, descarga de factura y valoración serena.",
          [
            "Importe final y desglose",
            "Ruta recorrida",
            "Selector de valoración y propina opcional",
            "Descarga de recibo PDF",
          ],
          ["Pendiente de valorar", "Valorado", "Recibo enviado"],
          "defined",
        ),
      ]),
      makeFlow(driverRole, "Operación y Gestión de Servicio", [
        makeScreen(
          "Disponibilidad y Zona Activa",
          "Permitir al conductor conectarse, visualizar zonas de demanda ejecutiva y consultar próximos servicios programados.",
          [
            "Interruptor En línea / En pausa",
            "Mapa de demanda discreta",
            "Cola de reservas programadas",
            "Resumen de jornada",
          ],
          ["Desconectado", "Disponible", "Reserva próxima"],
          "validated",
        ),
        makeScreen(
          "Oferta de Servicio Entrante",
          "Presentar datos esenciales del traslado entrante con lectura inmediata y alto contraste.",
          [
            "Distancia y tiempo al punto de recogida",
            "Categoría y notas VIP",
            "Tarifa estimada",
            "Botón Aceptar / Rechazar",
          ],
          ["Cuenta regresiva", "Aceptado", "Expirado"],
          "validated",
        ),
        makeScreen(
          "Navegación al Punto de Recogida",
          "Guiar sin distracciones hasta el pasajero con maniobras grandes y acceso rápido al chat.",
          [
            "Navegación paso a paso de alto contraste",
            "Dirección exacta de recogida",
            "Botón He llegado",
          ],
          ["En ruta a recogida", "Recalculando", "Cerca del punto"],
          "defined",
        ),
        makeScreen(
          "Espera y Verificación de Pasajero",
          "Controlar tiempo de cortesía y confirmar preferencias de cabina antes de iniciar la marcha.",
          [
            "Contador de espera tabular",
            "Preferencias del pasajero (silencio, temperatura)",
            "Deslizador Iniciar viaje",
          ],
          ["Tiempo de cortesía", "Espera extendida", "Pasajero a bordo"],
          "defined",
        ),
        makeScreen(
          "Trayecto Activo y Finalización",
          "Acompañar la ruta hacia el destino con visibilidad clara y cierre seguro mediante gesto intencional.",
          [
            "ETA al destino",
            "Paradas intermedias si existen",
            "Deslizador Finalizar servicio",
          ],
          ["En curso", "Llegando a destino", "Finalizado"],
          "defined",
        ),
        makeScreen(
          "Resumen de Ingresos y Bitácora",
          "Mostrar liquidación neta del viaje, historial diario y comprobantes.",
          [
            "Ingreso neto del trayecto",
            "Acumulado semanal",
            "Historial filtrable",
          ],
          ["Actualizado", "Pendiente de liquidación"],
          "defined",
        ),
      ]),
    ],
    references: [
      makeSavedRef(
        "Blacklane",
        "https://www.blacklane.com",
        "Lujo y Conserjería",
        "brand",
        "Referente de hospitalidad ejecutiva, reservas de aeropuerto y tono discreto.",
      ),
      makeSavedRef(
        "Wheely",
        "https://wheely.com",
        "Lujo y Conserjería",
        "brand",
        "Estándar visual de lujo silencioso y configuración de preferencias de cabina.",
      ),
      makeSavedRef(
        "Uber",
        "https://www.uber.com",
        "Movilidad y Mapas",
        "ux",
        "Arquitectura probada de hojas inferiores sobre mapa en tiempo real.",
      ),
      makeSavedRef(
        "Waze",
        "https://www.waze.com",
        "Movilidad y Mapas",
        "flows",
        "Criterios de legibilidad y áreas táctiles amplias en la app del conductor.",
      ),
    ],
  };
}

function buildSaasProject(
  name: string,
  scopes: ProjectScope[],
  timestamp: string,
): DesignProject {
  const memberRole = makeRole(
    "Miembro de Equipo",
    "Usuario diario que gestiona proyectos, actualiza estados de tareas y colabora en vistas compartidas.",
  );
  const workspaceAdmin = makeRole(
    "Administrador de Espacio",
    "Configura seguridad, facturación, integraciones API y estructura organizativa del espacio de trabajo.",
  );

  return {
    id: createEntityId("proj"),
    name,
    tagline: "Software operativo B2B de alta claridad, velocidad por teclado y control",
    templateId: "saas",
    scopes,
    createdAt: timestamp,
    updatedAt: timestamp,
    brief: {
      vision:
        "Ofrecer una plataforma de trabajo donde la densidad informativa conviva con una sensación de orden absoluto y latencia percibida mínima.",
      targetAudience:
        "Equipos de producto, operaciones y tecnología que trabajan varias horas al día frente a escritorio y exigen atajos rápidos.",
      valueProposition:
        "Flujos optimizados, tablas legibles con cifras tabulares, paleta de comandos y automatización transparente.",
      accessibilityTarget: "AA",
      differentiators:
        "Navegación instantánea por teclado, estados vacíos educativos y consistencia geométrica en tablas, filtros y paneles.",
      constraints:
        "Soporte prioritario de escritorio desde 1024px en adelante con vista de consulta adaptada a tablet y móvil.",
      roles: [memberRole, workspaceAdmin],
    },
    brand: {
      personality: {
        formalCasual: 38,
        luxuryAccessible: 60,
        editorialUtilitarian: 82,
        calmEnergetic: 45,
        archetype: "Ingeniero Metódico",
        voiceTone:
          "Directo, preciso y orientado a resultados. Explica consecuencias técnicas con claridad sin adornos innecesarios.",
        doList: [
          "Indicar atajos de teclado junto a las acciones frecuentes",
          "Usar etiquetas breves y consistentes en columnas y estados",
          "Comunicar el impacto exacto antes de cambios masivos o destructivos",
        ],
        dontList: [
          "No interrumpir el flujo de trabajo con pop-ups promocionales",
          "No abreviar términos críticos si generan ambigüedad",
          "No perder la posición de desplazamiento ni los filtros aplicados",
        ],
      },
      microcopy: {
        primaryCta: "Crear registro",
        secondaryCta: "Descartar cambios",
        loadingState: "Sincronizando espacio de trabajo...",
        emptyState: "No existen registros con los filtros actuales.",
        waitingState: "Aplicando actualización en segundo plano...",
        cancellationPrompt: "¿Deseas cancelar esta operación? Las modificaciones locales no se aplicarán.",
        errorGeneric: "No se pudo guardar la actualización. Revisa tu conexión o permisos.",
        successToast: "Actualización aplicada al espacio de trabajo.",
      },
      logo: {
        primaryLabel: `${name} — Marca Corporativa`,
        isotypeLabel: `${name} — Símbolo de Cuadrícula`,
        primaryDataUrl: "",
        isotypeDataUrl: "",
        clearSpaceRule: "Respetar un margen libre equivalente al ancho del símbolo en todos los lados.",
        minSizePx: 22,
        monochromeRule: "Monocromo en tinta pizarra (#0F172A) sobre fondos claros y blanco (#F8FAFC) en barras oscuras.",
        avoidRules: "No usar efectos de brillo ni agrupar el logotipo con insignias externas sin separación.",
      },
      colors: {
        defaultTheme: "light",
        light: SAAS_PALETTE.light,
        dark: SAAS_PALETTE.dark,
      },
      typography: {
        headingFont: "Plus Jakarta Sans",
        bodyFont: "Inter",
        monoFont: "JetBrains Mono",
        baseSizePx: 14,
        scaleRatio: 1.2,
        useTabularNums: true,
        headingWeight: 600,
        bodyLineHeight: 1.5,
        notes: "Base compacta de 14px para alta densidad en tablas, encabezados claros y código o IDs en JetBrains Mono.",
      },
      surfaces: {
        borderRadiusSm: 4,
        borderRadiusMd: 8,
        borderRadiusLg: 12,
        borderRadiusSheet: 16,
        elevationStyle: "subtle-border",
        useGlassBlur: false,
        blurIntensityPx: 8,
        notes: "Superficies nítidas delimitadas por bordes de 1px y estados hover uniformes.",
      },
      iconography: {
        style: "regular-stroke",
        strokeWidthPx: 1.5,
        visualMedium: "minimal-abstract",
        mapStyleNotes: "Diagramas de flujo y grafos de dependencias con conectores ortogonales claros.",
        imageryGuidelines: "Capturas de interfaz limpias sobre fondos neutros sin perspectivas exageradas.",
      },
    },
    uxPatterns: {
      navigationPattern:
        "Barra lateral fija con selector de espacio de trabajo, búsqueda rápida (Cmd/Ctrl+K) y migas de pan contextuales.",
      overlayRules:
        "Panel lateral deslizable (drawer) para inspeccionar detalles sin perder la tabla; modales solo para confirmaciones irreversibles.",
      loadingPattern:
        "Actualización optimista en cambios de estado y esqueletos por fila en cargas iniciales de tabla.",
      emptyStateRules:
        "Diferenciar claramente entre vista sin datos iniciales (onboarding) y vista sin coincidencias de filtro (botón limpiar filtros).",
      errorRecoveryRules:
        "Revertir actualizaciones optimistas fallidas con aviso claro y botón de reintento inmediato.",
      feedbackAndHaptics:
        "Confirmaciones sutiles en línea, indicadores de guardado automático y avisos toast con acción Deshacer.",
      chatAndCommsRules:
        "Hilos de comentarios con menciones (@usuario), formato Markdown básico y bandeja de notificaciones filtrable.",
      mapsAndLiveStateRules:
        "Indicador de presencia colaborativa discreto y sincronización automática en tiempo real sin recargas de página.",
    },
    platformSpecs: {
      web: {
        breakpoints: "md: 768px · lg: 1024px · xl: 1280px · 2xl: 1536px",
        gridSystem: "Layout de aplicación: barra lateral (248px) + área de trabajo fluida con padding de 24px.",
        hoverCursorRules: "Resaltado instantáneo de fila en tablas y tooltips informativos tras 250ms de reposo.",
        browserSupport: "Chrome, Edge, Firefox y Safari actuales en macOS, Windows y Linux.",
      },
      mobile: {
        osGuidelines: "Vista móvil orientada a triaje rápido, aprobaciones y consulta de notificaciones.",
        minTouchTargetPx: 44,
        safeAreaRules: "Respetar áreas seguras del sistema en listas fijas.",
        thumbZoneNotes: "Acciones de aprobación o cambio de estado en barra inferior contextual.",
        nativeGestures: "Deslizar fila para archivar o marcar como completado.",
      },
    },
    flows: [
      makeFlow(memberRole, "Operación Diaria", [
        makeScreen(
          "Tablero Principal y Filtros",
          "Centralizar elementos asignados, métricas del ciclo y filtros guardados.",
          ["Barra de filtros", "Tabla / Vista Kanban", "Botón de creación rápida"],
          ["Con elementos", "Sin coincidencias", "Carga inicial"],
          "validated",
        ),
        makeScreen(
          "Panel Lateral de Detalle",
          "Editar atributos, revisar actividad y comentar sin abandonar la lista.",
          ["Selector de estado", "Propiedades estructuradas", "Hilo de actividad"],
          ["Solo lectura", "Edición activa", "Guardando"],
          "defined",
        ),
      ]),
      makeFlow(workspaceAdmin, "Gobierno y Configuración", [
        makeScreen(
          "Miembros, Roles e Integraciones",
          "Gestionar invitaciones, permisos granulares y llaves de integración.",
          ["Matriz de permisos", "Listado de webhooks", "Registro de auditoría"],
          ["Activo", "Invitación pendiente", "Error de webhook"],
          "defined",
        ),
      ]),
    ],
    references: [
      makeSavedRef(
        "Linear",
        "https://linear.app",
        "SaaS y Productividad",
        "ux",
        "Estándar en velocidad operativa, bordes sutiles y paleta de comandos.",
      ),
      makeSavedRef(
        "Raycast",
        "https://www.raycast.com",
        "SaaS y Productividad",
        "brand",
        "Coherencia iconográfica y foco en productividad por teclado.",
      ),
    ],
  };
}

function buildFintechProject(
  name: string,
  scopes: ProjectScope[],
  timestamp: string,
): DesignProject {
  const holderRole = makeRole(
    "Titular de Cuenta",
    "Persona o empresa que consulta saldos, realiza transferencias, gestiona tarjetas y verifica movimientos.",
  );
  const complianceRole = makeRole(
    "Operador de Cumplimiento",
    "Especialista interno que revisa validaciones de identidad (KYC), alertas de riesgo y límites operativos.",
  );

  return {
    id: createEntityId("proj"),
    name,
    tagline: "Claridad financiera, transparencia absoluta y seguridad verificable",
    templateId: "fintech",
    scopes,
    createdAt: timestamp,
    updatedAt: timestamp,
    brief: {
      vision:
        "Dar control total sobre cada movimiento financiero mediante jerarquía numérica inequívoca, desglose transparente y confirmaciones seguras.",
      targetAudience:
        "Usuarios digitales que administran ahorros, pagos cotidianos o cuentas multidivisa desde su teléfono y navegador.",
      valueProposition:
        "Cero comisiones ocultas, tipos de cambio claros en tiempo real, seguridad biométrica fluida y soporte resolutivo.",
      accessibilityTarget: "AAA",
      differentiators:
        "Contraste reforzado en montos y advertencias, cifras tabulares estrictas y arquitectura antifraude comprensible.",
      constraints:
        "Cumplimiento de verificación en dos pasos, ocultación opcional de saldos en público y prevención de envíos duplicados.",
      roles: [holderRole, complianceRole],
    },
    brand: {
      personality: {
        formalCasual: 32,
        luxuryAccessible: 50,
        editorialUtilitarian: 65,
        calmEnergetic: 30,
        archetype: "Custodio Transparente",
        voiceTone:
          "Firme, cercano y totalmente transparente. Explica comisiones, tiempos de acreditación y riesgos sin letra pequeña.",
        doList: [
          "Desglosar monto enviado, comisión y monto recibido antes de confirmar",
          "Confirmar explícitamente acciones irreversibles con resumen de destinatario",
          "Utilizar español claro en lugar de jerga bancaria críptica",
        ],
        dontList: [
          "No usar humor en pantallas de bloqueo de cuenta o fraude",
          "No ocultar tipos de cambio ni fechas estimadas de acreditación",
          "No permitir doble envío accidental al pulsar dos veces el botón",
        ],
      },
      microcopy: {
        primaryCta: "Confirmar transferencia",
        secondaryCta: "Revisar datos",
        loadingState: "Verificando saldo y límites operativos...",
        emptyState: "Aún no registras movimientos en este período.",
        waitingState: "Validando operación con autorización biométrica...",
        cancellationPrompt: "¿Deseas cancelar esta transferencia? No se realizará ningún cargo.",
        errorGeneric: "La operación no pudo procesarse y tu saldo permanece intacto.",
        successToast: "Transferencia enviada. Comprobante disponible en movimientos.",
      },
      logo: {
        primaryLabel: `${name} — Marca Institucional`,
        isotypeLabel: `${name} — Sello / Bóveda`,
        primaryDataUrl: "",
        isotypeDataUrl: "",
        clearSpaceRule: "Conservar margen libre equivalente a la altura del sello en todo formato.",
        minSizePx: 26,
        monochromeRule: "En tarjetas físicas y recibos usar negro puro o verde esmeralda profundo (#047857).",
        avoidRules: "No combinar con colores de alerta roja ni sobreponer textos sobre el sello.",
      },
      colors: {
        defaultTheme: "dark",
        light: FINTECH_PALETTE.light,
        dark: FINTECH_PALETTE.dark,
      },
      typography: {
        headingFont: "Plus Jakarta Sans",
        bodyFont: "Inter",
        monoFont: "JetBrains Mono",
        baseSizePx: 16,
        scaleRatio: 1.25,
        useTabularNums: true,
        headingWeight: 700,
        bodyLineHeight: 1.5,
        notes: "Separar visualmente parte entera y centavos en saldos principales; uso estricto de cifras tabulares.",
      },
      surfaces: {
        borderRadiusSm: 8,
        borderRadiusMd: 14,
        borderRadiusLg: 20,
        borderRadiusSheet: 24,
        elevationStyle: "subtle-border",
        useGlassBlur: false,
        blurIntensityPx: 10,
        notes: "Tarjetas con alta legibilidad, bordes definidos y separación clara entre saldos propios y operaciones externas.",
      },
      iconography: {
        style: "regular-stroke",
        strokeWidthPx: 1.75,
        visualMedium: "minimal-abstract",
        mapStyleNotes: "En mapas de comercios o cajeros usar pines de alto contraste y dirección verificada.",
        imageryGuidelines: "Gráficos vectoriales limpios, tarjetas virtuales con texturas sutiles y cero ruido decorativo.",
      },
    },
    uxPatterns: {
      navigationPattern:
        "Barra inferior con 4 pilares (Inicio, Transferir, Tarjetas, Perfil) en móvil y navegación lateral clara en web.",
      overlayRules:
        "Hojas inferiores para selección de divisa o destinatario; pantalla dedicada completa para verificación biométrica.",
      loadingPattern:
        "Bloqueo inmediato del botón de envío con estado 'Procesando' idempotente para evitar duplicidades.",
      emptyStateRules:
        "Explicar cómo realizar el primer ingreso o transferencia con guía paso a paso.",
      errorRecoveryRules:
        "Asegurar explícitamente al usuario que no se realizó ningún débito cuando falle una transacción.",
      feedbackAndHaptics:
        "Confirmación háptica diferenciada al completar envío o bloquear tarjeta.",
      chatAndCommsRules:
        "Canal de soporte verificado dentro de la app con número de caso y resumen de movimiento adjunto.",
      mapsAndLiveStateRules:
        "Cotización de tipo de cambio con indicador de vigencia y actualización transparente antes de confirmar.",
    },
    platformSpecs: {
      web: {
        breakpoints: "sm: 640px · md: 768px · lg: 1024px · xl: 1280px",
        gridSystem: "Dashboard de 12 columnas con tarjeta de saldo destacada y tabla de movimientos exportable.",
        hoverCursorRules: "Enfoque de teclado obligatorio en todo flujo de pagos y descarga de extractos.",
        browserSupport: "Navegadores modernos con soporte WebAuthn / Passkeys.",
      },
      mobile: {
        osGuidelines: "Integración nativa con Face ID, Touch ID y BiometricPrompt en Android.",
        minTouchTargetPx: 48,
        safeAreaRules: "Ocultar vistas sensibles al pasar la app a segundo plano en el selector de tareas.",
        thumbZoneNotes: "Teclado numérico personalizado y botón confirmar siempre al alcance del pulgar.",
        nativeGestures: "Deslizar tarjeta virtual para ver CVV temporal o congelar.",
      },
    },
    flows: [
      makeFlow(holderRole, "Billetera y Transferencias", [
        makeScreen(
          "Resumen de Saldos y Movimientos",
          "Mostrar saldo disponible, botón de ocultar importes y últimos movimientos clasificados.",
          ["Saldo con modo privacidad", "Accesos rápidos", "Lista de movimientos"],
          ["Saldo visible", "Saldo oculto", "Sin movimientos"],
          "validated",
        ),
        makeScreen(
          "Configurar Transferencia",
          "Seleccionar destinatario, monto y divisa con cálculo transparente de comisión.",
          ["Selector de destinatario", "Teclado de monto tabular", "Desglose de comisión"],
          ["Ingresando monto", "Saldo insuficiente", "Listo para revisar"],
          "validated",
        ),
        makeScreen(
          "Confirmación Biométrica y Comprobante",
          "Validar identidad del titular y emitir comprobante compartible inmediato.",
          ["Resumen inmutable de envío", "Reto biométrico", "Comprobante PDF / imagen"],
          ["Autenticando", "Éxito", "Rechazada / Reintento"],
          "defined",
        ),
      ]),
      makeFlow(complianceRole, "Verificación y Riesgo", [
        makeScreen(
          "Revisión KYC y Alertas",
          "Evaluar documentación de identidad y resolver revisiones manuales con trazabilidad.",
          ["Visor de documentos", "Bitácora de reglas", "Acciones Aprobar / Solicitar respaldo"],
          ["Pendiente", "En revisión", "Aprobada", "Rechazada"],
          "defined",
        ),
      ]),
    ],
    references: [
      makeSavedRef(
        "Wise",
        "https://wise.com",
        "Fintech y Billeteras",
        "ux",
        "Referente en claridad de comisiones y líneas de tiempo de transferencia.",
      ),
      makeSavedRef(
        "Revolut",
        "https://www.revolut.com",
        "Fintech y Billeteras",
        "brand",
        "Tipografía numérica y gestión ágil de tarjetas virtuales.",
      ),
    ],
  };
}

function buildEcommerceProject(
  name: string,
  scopes: ProjectScope[],
  timestamp: string,
): DesignProject {
  const shopperRole = makeRole(
    "Comprador",
    "Cliente que explora colecciones editoriales, compara variantes de producto, gestiona su bolsa y realiza seguimiento de envíos.",
  );
  const merchandiserRole = makeRole(
    "Gestor de Catálogo",
    "Responsable de curar colecciones, actualizar existencias, configurar guías de tallas y supervisar pedidos.",
  );

  return {
    id: createEntityId("proj"),
    name,
    tagline: "Comercio editorial sereno donde producto y narrativa respiran juntos",
    templateId: "ecommerce",
    scopes,
    createdAt: timestamp,
    updatedAt: timestamp,
    brief: {
      vision:
        "Diseñar una tienda digital que se sienta como un catálogo editorial curado, equilibrando fotografía sensorial con decisiones de compra sin fricción.",
      targetAudience:
        "Compradores exigentes que valoran diseño, materiales, procedencia del producto y un proceso de pago transparente.",
      valueProposition:
        "Exploración inspiradora, información técnica clara sobre tallas o ingredientes, bolsa lateral inmediata y checkout breve.",
      accessibilityTarget: "AA",
      differentiators:
        "Tipografía editorial con contraste cálido, ausencia de ventanas intrusivas y claridad absoluta en costos de envío y devoluciones.",
      constraints:
        "Optimizar carga progresiva de imágenes de alta resolución para mantener navegación ágil en redes móviles.",
      roles: [shopperRole, merchandiserRole],
    },
    brand: {
      personality: {
        formalCasual: 45,
        luxuryAccessible: 30,
        editorialUtilitarian: 25,
        calmEnergetic: 28,
        archetype: "Curador Sensorial",
        voiceTone:
          "Cálido, culto y descriptivo. Destaca origen, textura y uso real de cada pieza sin recurrir a urgencia falsa.",
        doList: [
          "Acompañar cada producto con datos reales de dimensiones, cuidado y envío",
          "Mantener visibilidad constante de disponibilidad y tiempos de entrega",
          "Dar protagonismo al producto con espacio en blanco generoso",
        ],
        dontList: [
          "No usar contadores artificiales de 'solo queda 1' ni ventanas emergentes agresivas",
          "No sobrecargar las tarjetas de catálogo con más de 3 datos clave",
          "No exigir registro obligatorio antes de revisar opciones de envío",
        ],
      },
      microcopy: {
        primaryCta: "Agregar a la bolsa",
        secondaryCta: "Guardar en favoritos",
        loadingState: "Preparando catálogo y disponibilidad...",
        emptyState: "Tu bolsa está vacía. Explora las colecciones destacadas para comenzar.",
        waitingState: "Validando existencias y preparando tu resumen de envío...",
        cancellationPrompt: "¿Deseas cancelar la compra? Los artículos permanecerán guardados en tu bolsa.",
        errorGeneric: "No pudimos actualizar tu bolsa. Por favor, inténtalo de nuevo.",
        successToast: "Producto agregado a tu bolsa.",
      },
      logo: {
        primaryLabel: `${name} — Marca Editorial`,
        isotypeLabel: `${name} — Monograma de Empaque`,
        primaryDataUrl: "",
        isotypeDataUrl: "",
        clearSpaceRule: "Margen libre equivalente a dos veces el ancho del trazo principal.",
        minSizePx: 26,
        monochromeRule: "En etiquetas textiles y papel usar carbón cálido (#1C1917) o arena (#FAF7F2).",
        avoidRules: "No colocar sobre fotografías complejas sin velo tonal previo.",
      },
      colors: {
        defaultTheme: "light",
        light: ECOMMERCE_PALETTE.light,
        dark: ECOMMERCE_PALETTE.dark,
      },
      typography: {
        headingFont: "Playfair Display",
        bodyFont: "Inter",
        monoFont: "JetBrains Mono",
        baseSizePx: 16,
        scaleRatio: 1.25,
        useTabularNums: true,
        headingWeight: 600,
        bodyLineHeight: 1.6,
        notes: "Contraste entre serif editorial en colecciones/titulares y sans funcional en precios, tallas y especificaciones.",
      },
      surfaces: {
        borderRadiusSm: 2,
        borderRadiusMd: 6,
        borderRadiusLg: 12,
        borderRadiusSheet: 18,
        elevationStyle: "flat",
        useGlassBlur: false,
        blurIntensityPx: 8,
        notes: "Estética arquitectónica con radios contenidos, bordes tenues y protagonismo total para la fotografía.",
      },
      iconography: {
        style: "thin-stroke",
        strokeWidthPx: 1.5,
        visualMedium: "editorial-photo",
        mapStyleNotes: "Localizador de tiendas físicas con paleta cálida desaturada y horarios claros.",
        imageryGuidelines: "Luz natural lateral, fondos minerales o lino neutro, coherencia de relación de aspecto 4:5 en fichas.",
      },
    },
    uxPatterns: {
      navigationPattern:
        "Cabecera limpia con colecciones principales, búsqueda predictiva visual e ícono de bolsa con contador discreto.",
      overlayRules:
        "Panel lateral (drawer) para la bolsa de compras; modal limpio solo para guía de tallas o vista rápida.",
      loadingPattern:
        "Marcadores de imagen en proporción exacta 4:5 para evitar saltos de diseño (CLS cero).",
      emptyStateRules:
        "Bolsa vacía sugiere colecciones curadas y piezas vistas recientemente.",
      errorRecoveryRules:
        "Si una variante se agota antes de pagar, ofrecer alternativa inmediata o aviso de reposición sin vaciar la bolsa.",
      feedbackAndHaptics:
        "Transición suave en el botón 'Agregado' y apertura opcional no intrusiva de la bolsa lateral.",
      chatAndCommsRules:
        "Confirmaciones de pedido con línea de tiempo clara de preparación, despacho y entrega.",
      mapsAndLiveStateRules:
        "Seguimiento de envío integrado en el detalle del pedido con enlace directo al transportista.",
    },
    platformSpecs: {
      web: {
        breakpoints: "sm: 640px · md: 768px · lg: 1024px · xl: 1280px",
        gridSystem: "Catálogo en cuadrícula de 2 columnas en móvil y 3-4 columnas en escritorio con filtros horizontales.",
        hoverCursorRules: "Cambio sutil a segunda fotografía de detalle al pasar el cursor sobre la tarjeta de producto.",
        browserSupport: "Últimas versiones estables de Chrome, Safari, Firefox y Edge.",
      },
      mobile: {
        osGuidelines: "Comercio móvil optimizado para navegación con pulgar y pagos nativos Apple Pay / Google Pay.",
        minTouchTargetPx: 44,
        safeAreaRules: "Barra fija inferior en ficha de producto protegida con safe-area-inset-bottom.",
        thumbZoneNotes: "Selector de talla y CTA de compra accesibles sin estirar el pulgar.",
        nativeGestures: "Deslizamiento horizontal en galería de producto con zoom por pellizco.",
      },
    },
    flows: [
      makeFlow(shopperRole, "Descubrimiento y Compra", [
        makeScreen(
          "Portada Editorial y Catálogo",
          "Presentar narrativa de colección y permitir filtrar por categoría, material o disponibilidad.",
          ["Bloque editorial inicial", "Filtros minimalistas", "Tarjetas 4:5 con precio tabular"],
          ["Cargando", "Catálogo activo", "Sin resultados"],
          "validated",
        ),
        makeScreen(
          "Ficha de Producto",
          "Facilitar evaluación detallada mediante galería, variantes, guía de tallas y transparencia de envío.",
          ["Galería deslizable", "Selector de variantes", "Acordeón de materiales y envío", "CTA Agregar a la bolsa"],
          ["Disponible", "Últimas unidades", "Agotado con aviso"],
          "validated",
        ),
        makeScreen(
          "Bolsa Lateral y Checkout",
          "Permitir ajustar cantidades, aplicar códigos y completar envío y pago en pasos claros.",
          ["Resumen editable", "Cálculo de envío", "Pago express y tarjeta", "Confirmación de pedido"],
          ["Bolsa abierta", "Validando envío", "Pedido confirmado"],
          "defined",
        ),
      ]),
      makeFlow(merchandiserRole, "Gestión Comercial", [
        makeScreen(
          "Gestión de Catálogo y Pedidos",
          "Administrar variantes, inventario y estado de preparación de pedidos.",
          ["Listado de inventario", "Editor de ficha", "Tablero de envíos"],
          ["En stock", "Stock bajo", "Pedido despachado"],
          "defined",
        ),
      ]),
    ],
    references: [
      makeSavedRef(
        "Aesop",
        "https://www.aesop.com",
        "E-commerce Editorial",
        "brand",
        "Dirección editorial cálida, contraste tipográfico y fichas detalladas.",
      ),
      makeSavedRef(
        "Apple Store",
        "https://www.apple.com/store",
        "E-commerce Editorial",
        "flows",
        "Claridad paso a paso en la configuración de variantes y checkout.",
      ),
    ],
  };
}

/**
 * Creates a complete, customizable DesignProject initialized from one of the studio templates.
 */
export function createProjectFromTemplate(
  name: string,
  templateId: TemplateId,
  scopes?: ProjectScope[],
): DesignProject {
  const meta =
    TEMPLATE_METADATA.find((item) => item.id === templateId) ??
    TEMPLATE_METADATA[0];

  const resolvedName = name.trim().length > 0 ? name.trim() : meta?.title ?? "Nuevo Proyecto";
  const resolvedScopes: ProjectScope[] = scopes
    ? [...scopes]
    : [...(meta?.recommendedScopes ?? ["brand", "web", "app"])];
  const timestamp = new Date().toISOString();

  switch (templateId) {
    case "mobility":
      return buildMobilityProject(resolvedName, resolvedScopes, timestamp);
    case "saas":
      return buildSaasProject(resolvedName, resolvedScopes, timestamp);
    case "fintech":
      return buildFintechProject(resolvedName, resolvedScopes, timestamp);
    case "ecommerce":
      return buildEcommerceProject(resolvedName, resolvedScopes, timestamp);
    case "general":
    default:
      return buildGeneralProject(resolvedName, resolvedScopes, timestamp);
  }
}
