import type { ModuleId } from "../types/design.ts";

export type ReferenceCategory =
  | "Flujos Móviles y UX"
  | "Dirección de Arte"
  | "Editorial y Marca Web"
  | "Movilidad y Mapas"
  | "Lujo y Conserjería"
  | "Fintech y Billeteras"
  | "SaaS y Productividad"
  | "E-commerce Editorial"
  | "Herramientas de Color y Tipografía";

export interface CuratedReference {
  id: string;
  title: string;
  url: string;
  category: ReferenceCategory;
  recommendedModule: ModuleId;
  tags: string[];
  description: string;
  whatToStudy: string;
}

export const REFERENCE_CATEGORIES: readonly ReferenceCategory[] = [
  "Flujos Móviles y UX",
  "Dirección de Arte",
  "Editorial y Marca Web",
  "Movilidad y Mapas",
  "Lujo y Conserjería",
  "Fintech y Billeteras",
  "SaaS y Productividad",
  "E-commerce Editorial",
  "Herramientas de Color y Tipografía",
] as const;

export const CURATED_REFERENCES: readonly CuratedReference[] = [
  {
    id: "ref-mobbin",
    title: "Mobbin",
    url: "https://mobbin.com",
    category: "Flujos Móviles y UX",
    recommendedModule: "flows",
    tags: ["iOS", "Android", "Web", "Patrones UX", "Onboarding"],
    description:
      "Biblioteca exhaustiva de flujos reales pantalla por pantalla de aplicaciones iOS, Android y web en producción.",
    whatToStudy:
      "Secuencias completas de onboarding, permisos nativos, hojas inferiores y manejo de errores reales.",
  },
  {
    id: "ref-pageflows",
    title: "Page Flows",
    url: "https://pageflows.com",
    category: "Flujos Móviles y UX",
    recommendedModule: "flows",
    tags: ["Flujos", "Microinteracciones", "Video", "UX"],
    description:
      "Archivo curado de recorridos grabados en video que muestran transiciones, estados de carga y confirmaciones.",
    whatToStudy:
      "Continuidad entre pantallas, retroalimentación visual al enviar formularios y estados vacíos.",
  },
  {
    id: "ref-dribbble",
    title: "Dribbble",
    url: "https://dribbble.com",
    category: "Dirección de Arte",
    recommendedModule: "brand",
    tags: ["UI", "Visual", "Iconografía", "Componentes"],
    description:
      "Escaparate global de exploración visual, sistemas de componentes, iconografía y conceptos de interfaz.",
    whatToStudy:
      "Tratamiento de superficies, contraste cromático, tarjetas de resumen y dirección estética.",
  },
  {
    id: "ref-behance",
    title: "Behance",
    url: "https://www.behance.net",
    category: "Dirección de Arte",
    recommendedModule: "brand",
    tags: ["Branding", "Casos de Estudio", "Identidad", "Sistemas"],
    description:
      "Portafolios completos de identidad de marca, manuales gráficos, fotografía de producto y casos de diseño.",
    whatToStudy:
      "Construcción integral de marca: retícula de logotipo, aplicaciones impresas y dirección de arte.",
  },
  {
    id: "ref-awwwards",
    title: "Awwwards",
    url: "https://www.awwwards.com",
    category: "Editorial y Marca Web",
    recommendedModule: "brand",
    tags: ["Web", "Tipografía", "Motion", "Editorial"],
    description:
      "Directorio de sitios web destacados por su ejecución tipográfica, composición editorial y diseño interactivo.",
    whatToStudy:
      "Ritmo de lectura en pantalla grande, jerarquía de titulares y transiciones sobrias.",
  },
  {
    id: "ref-godly",
    title: "Godly",
    url: "https://godly.website",
    category: "Editorial y Marca Web",
    recommendedModule: "ux",
    tags: ["Landing", "Web", "Minimalismo", "Curaduría"],
    description:
      "Selección de sitios web contemporáneos con alto criterio estético, diseño limpio y microinteracciones precisas.",
    whatToStudy:
      "Arquitectura de páginas de producto, estados hover en escritorio y uso del espacio negativo.",
  },
  {
    id: "ref-uber",
    title: "Uber",
    url: "https://www.uber.com",
    category: "Movilidad y Mapas",
    recommendedModule: "ux",
    tags: ["Movilidad", "Mapas", "Tiempo Real", "Hojas Inferiores"],
    description:
      "Referente funcional de movilidad urbana con mapa persistente, cálculo instantáneo de ruta y estados por etapa.",
    whatToStudy:
      "Desglose progresivo en bottom sheets, tipografía tabular en tarifas y seguimiento en vivo del conductor.",
  },
  {
    id: "ref-cabify",
    title: "Cabify",
    url: "https://cabify.com",
    category: "Movilidad y Mapas",
    recommendedModule: "flows",
    tags: ["Movilidad", "Pasajero", "Preferencias", "Español"],
    description:
      "Experiencia limpia de transporte urbano y corporativo con énfasis en preferencias de viaje y claridad en español.",
    whatToStudy:
      "Tono de microcopy cercano pero profesional, selección de categorías y detalle de factura corporativa.",
  },
  {
    id: "ref-bolt",
    title: "Bolt",
    url: "https://bolt.eu",
    category: "Movilidad y Mapas",
    recommendedModule: "flows",
    tags: ["Movilidad", "Velocidad", "Contrastes", "App"],
    description:
      "Interfaz de alta eficiencia orientada a reducir pasos entre la apertura de la app y la confirmación del trayecto.",
    whatToStudy:
      "Atajos de destinos frecuentes, jerarquía de CTA único y tiempos de respuesta percibidos.",
  },
  {
    id: "ref-waze",
    title: "Waze",
    url: "https://www.waze.com",
    category: "Movilidad y Mapas",
    recommendedModule: "ux",
    tags: ["Navegación", "Conductor", "Legibilidad", "Mapas"],
    description:
      "Referencia técnica en legibilidad durante la conducción, alertas contextuales y contraste de mapas en modo día y noche.",
    whatToStudy:
      "Áreas táctiles amplias para conductores, jerarquía de maniobras y reducción de carga cognitiva en movimiento.",
  },
  {
    id: "ref-blacklane",
    title: "Blacklane",
    url: "https://www.blacklane.com",
    category: "Lujo y Conserjería",
    recommendedModule: "brand",
    tags: ["Chófer", "Ejecutivo", "Conserjería", "Reservas"],
    description:
      "Servicio global de chófer ejecutivo con estética sobria, foco en traslados al aeropuerto y reservas anticipadas.",
    whatToStudy:
      "Paletas oscuras con acentos cálidos, lenguaje de hospitalidad ejecutiva y confirmación de vuelo/recogida.",
  },
  {
    id: "ref-wheely",
    title: "Wheely",
    url: "https://wheely.com",
    category: "Lujo y Conserjería",
    recommendedModule: "brand",
    tags: ["Lujo Silencioso", "Chófer", "Editorial", "Minimalismo"],
    description:
      "Estándar de lujo silencioso en movilidad privada: fotografía atmosférica, tipografía refinada y flujos sin ruido visual.",
    whatToStudy:
      "Personalización de cabina (temperatura, silencio, ruta), tarjetas minimalistas y tono de discreción absoluta.",
  },
  {
    id: "ref-alto",
    title: "Alto",
    url: "https://www.ridealto.com",
    category: "Lujo y Conserjería",
    recommendedModule: "ux",
    tags: ["Hospitalidad", "Flota Propia", "Experiencia Cabina"],
    description:
      "Movilidad de hospitalidad con control ambiental desde la app, iluminación personalizada y comunicación cuidada.",
    whatToStudy:
      "Controles de ambiente dentro del viaje activo, mensajería estructurada y cierre de experiencia post-viaje.",
  },
  {
    id: "ref-revolut",
    title: "Revolut",
    url: "https://www.revolut.com",
    category: "Fintech y Billeteras",
    recommendedModule: "brand",
    tags: ["Fintech", "Billetera", "Tabular Nums", "Tarjetas"],
    description:
      "Ecosistema financiero móvil con altísima densidad informativa bien ordenada, animaciones fluidas y cambio de divisas claro.",
    whatToStudy:
      "Formato numérico tabular, jerarquía de montos principales/decimales y tarjetas de seguridad biométrica.",
  },
  {
    id: "ref-wise",
    title: "Wise",
    url: "https://wise.com",
    category: "Fintech y Billeteras",
    recommendedModule: "ux",
    tags: ["Transferencias", "Transparencia", "Microcopy", "Accesibilidad"],
    description:
      "Referente en claridad financiera, desglose honesto de comisiones y lenguaje comprensible en transacciones internacionales.",
    whatToStudy:
      "Microcopy sin ambigüedades, líneas de tiempo de estado de transferencia y contraste AA/AAA estricto.",
  },
  {
    id: "ref-nubank",
    title: "Nubank",
    url: "https://nubank.com.br",
    category: "Fintech y Billeteras",
    recommendedModule: "brand",
    tags: ["Banca Digital", "Voz de Marca", "Simplicidad", "Latam"],
    description:
      "Identidad reconocible y arquitectura móvil enfocada en reducir fricción bancaria mediante diseño directo y humano.",
    whatToStudy:
      "Coherencia de voz entre soporte, estados de cuenta y pantallas de confirmación crítica.",
  },
  {
    id: "ref-linear",
    title: "Linear",
    url: "https://linear.app",
    category: "SaaS y Productividad",
    recommendedModule: "ux",
    tags: ["SaaS", "Dark UI", "Atajos", "Bordes Sutiles"],
    description:
      "Referencia de diseño para software B2B moderno: superficies oscuras calibradas, tipografía precisa y velocidad operativa.",
    whatToStudy:
      "Escala de elevación con bordes sutiles, paletas de comandos y densidad equilibrada en escritorio.",
  },
  {
    id: "ref-raycast",
    title: "Raycast",
    url: "https://www.raycast.com",
    category: "SaaS y Productividad",
    recommendedModule: "brand",
    tags: ["Productividad", "Paleta Oscura", "Glassmorphism", "Iconos"],
    description:
      "Producto de escritorio con estética cuidada, foco en teclado, desenfoques controlados e iconografía consistente.",
    whatToStudy:
      "Uso contenido de glassmorphism, foco de teclado visible y coherencia entre app nativa y web editorial.",
  },
  {
    id: "ref-apple-store",
    title: "Apple Store",
    url: "https://www.apple.com/store",
    category: "E-commerce Editorial",
    recommendedModule: "flows",
    tags: ["Retail", "Configurador", "Producto", "Espacio Blanco"],
    description:
      "Ejemplo de comercio digital donde cada decisión técnica se presenta paso a paso con calma visual y fotografía precisa.",
    whatToStudy:
      "Configuradores progresivos sin saturación, resumen fijo de compra y jerarquía tipográfica limpia.",
  },
  {
    id: "ref-aesop",
    title: "Aesop",
    url: "https://www.aesop.com",
    category: "E-commerce Editorial",
    recommendedModule: "brand",
    tags: ["Editorial", "Sensorial", "Tipografía", "Tono de Voz"],
    description:
      "Referente de comercio editorial cálido donde la narrativa de producto, la fotografía orgánica y el ritmo pausado guían la compra.",
    whatToStudy:
      "Combinación de tipografía serif editorial con fichas técnicas escaneables y paletas neutras cálidas.",
  },
  {
    id: "ref-google-fonts",
    title: "Google Fonts",
    url: "https://fonts.google.com",
    category: "Herramientas de Color y Tipografía",
    recommendedModule: "brand",
    tags: ["Tipografía", "Variables", "Pesos", "Soporte Español"],
    description:
      "Catálogo abierto de tipografías con soporte completo de diacríticos en español, ejes variables y vista previa de lectura.",
    whatToStudy:
      "Emparejamiento de fuentes Display/Body, disponibilidad de tnum (cifras tabulares) y pesos intermedios.",
  },
  {
    id: "ref-realtime-colors",
    title: "Realtime Colors",
    url: "https://www.realtimecolors.com",
    category: "Herramientas de Color y Tipografía",
    recommendedModule: "brand",
    tags: ["Color", "Contraste", "Modo Claro/Oscuro", "Tokens"],
    description:
      "Herramienta interactiva para probar paletas de marca directamente sobre una interfaz realista con verificación de contraste.",
    whatToStudy:
      "Equilibrio entre fondo, superficie, color primario y legibilidad de texto secundario en ambos temas.",
  },
] as const;
