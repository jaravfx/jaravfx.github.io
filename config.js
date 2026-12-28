/* =====================================================================
   CONFIGURACIÓN DE JARAVFX
   Aquí se cambian el contacto, las redes, los departamentos y los videos.
   Los textos (títulos, descripciones, mensajes) están en i18n.js.
   ===================================================================== */
window.CONFIG = {
  contacto: {
    // Número con indicativo (57 = Colombia), sin "+" ni espacios.
    whatsapp: "573014428179",
    correo: "personalbrand.jaramillo@gmail.com",
  },

  // Una red con la url vacía no se muestra.
  redes: [
    { nombre: "Instagram", url: "https://www.instagram.com/jara.vfx/" },
    { nombre: "YouTube", url: "" }, // PENDIENTE
    { nombre: "X", url: "https://x.com/jara_vfx" },
  ],

  // Breakdowns de YouTube. Vacío = se muestra "Próximamente".
  // Ejemplo: { titulo: "Cómo hice el anuncio de F1", url: "https://youtu.be/..." }
  youtube: [],

  // PORTADA: id del video que abre el botón de la primera pantalla.
  // El fondo son hero.mp4 (computador) y hero-movil.mp4 (celular), en assets/video.
  portada: "iphone",

  /* DEPARTAMENTOS
     Para agregar uno (por ejemplo, bienes raíces):
       1. Copia un bloque de aquí y cámbiale el id: "inmobiliaria".
       2. En i18n.js agrega departamentos.inmobiliaria en "es" y en "en".
     El menú, el bloque, el filtro y el mensaje de WhatsApp salen solos.
       principal: id del video del bloque grande
       lateral:   id del video del bloque vertical
       loop/poster en lateral son opcionales (un recorte vertical propio) */
  departamentos: [
    {
      id: "anuncios",
      principal: "pit-stop",
      lateral: {
        video: "iphone",
        loop: "assets/video/hero-movil.mp4",
        poster: "assets/img/hero-movil.webp",
      },
    },
    {
      id: "animacion",
      principal: "sunflower",
      lateral: {
        video: "sunflower",
        loop: "assets/video/sunflower-vertical.mp4",
        poster: "assets/img/sunflower-vertical.webp",
      },
    },
  ],

  /* VIDEOS, en el orden en que aparecen.
       loop:     clip corto sin sonido para las grillas
       completo: versión con sonido, solo se descarga al abrirla
       concepto: true muestra la etiqueta "Concepto" (pieza propia, no encargo)
     Los videos no llevan título a la vista. En i18n.js, videos.<id> es una
     descripción corta que solo leen los lectores de pantalla. */
  videos: [
    {
      id: "iphone",
      departamento: "anuncios",
      loop: "assets/video/iphone-loop.mp4",
      completo: "assets/video/iphone.mp4",
      poster: "assets/img/iphone.webp",
      duracion: "0:22",
      concepto: true,
    },
    {
      id: "pit-stop",
      departamento: "anuncios",
      loop: "assets/video/pit-stop-loop.mp4",
      completo: "assets/video/pit-stop.mp4",
      poster: "assets/img/pit-stop.webp",
      duracion: "0:38",
      concepto: true,
    },
    {
      id: "sunflower",
      departamento: "animacion",
      loop: "assets/video/sunflower-loop.mp4",
      completo: "assets/video/sunflower.mp4",
      poster: "assets/img/sunflower.webp",
      duracion: "2:02",
    },
    {
      id: "tren",
      departamento: "anuncios",
      loop: "assets/video/tren-loop.mp4",
      completo: "assets/video/tren.mp4",
      poster: "assets/img/tren.webp",
      duracion: "0:39",
      concepto: true,
    },
    {
      id: "mancha",
      departamento: "anuncios",
      loop: "assets/video/mancha-loop.mp4",
      completo: "assets/video/mancha.mp4",
      poster: "assets/img/mancha.webp",
      duracion: "0:41",
      concepto: true,
    },
  ],

  // CÓMO TRABAJO: material real de un solo proyecto. Para mostrar otro, cambia los archivos.
  proceso: {
    video: "tren", // el que se abre con "Ver video"
    producto: "assets/img/proceso/producto.webp",
    elenco: ["assets/img/proceso/elenco-1.webp", "assets/img/proceso/elenco-2.webp", "assets/img/proceso/elenco-3.webp", "assets/img/proceso/elenco-4.webp"],
    locacion: "assets/img/proceso/locacion.webp",
    tomas: { loop: "assets/video/proceso-loop.mp4", poster: "assets/img/proceso/tomas.webp" },
    montaje: "assets/img/proceso/montaje.webp",
    audio: "assets/img/proceso/audio.webp",
  },

  // Paneles junto a "Proyectos abiertos"
  herramientas: [
    { nombre: "Higgsfield", loop: "assets/video/higgsfield.mp4", poster: "assets/img/higgsfield.webp" },
    { nombre: "After Effects", loop: "assets/video/after-effects.mp4", poster: "assets/img/after-effects.webp" },
    { nombre: "Premiere Pro", loop: "assets/video/premiere.mp4", poster: "assets/img/premiere.webp" },
  ],
};
