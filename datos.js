/* ============================================================
   LO ÚNICO QUE NECESITAS EDITAR PARA PUBLICAR EL AVISO
   ============================================================ */
window.DATOS = {
  nombre: "Sprinter 316 Camper",

  // Precio exacto y su moneda (EUR, USD, CLP o GBP). Las otras se calculan desde aquí.
  precio: 62300000,
  monedaPrecio: "CLP",

  // Medidas exteriores en milímetros (modelo L3H2).
  medidas: { largo: 6967, ancho: 2020, anchoEspejos: 2345, alto: 2616, ejes: 4325 },

  // Ciudad donde se puede visitar. Vacío = no se muestra.
  ubicacion: "",

  // Contacto directo. Vacío = el botón no aparece.
  whatsapp: "",        // solo números con código de país, ej. "56912345678"
  email: "",           // este correo queda visible para todos

  // Dirección que entrega Formspree, ej. "https://formspree.io/f/abcdwxyz"
  // Mientras esté vacía, el formulario avisa que no envió nada.
  formulario: "",

  // Foto de portada, ej. "fotos/exterior-01.webp". 
  portada: "fotos/exterior-07.webp",

  // Videos. Un archivo propio de menos de 25 MB, o uno de YouTube con el código
  // final del enlace: { youtube: "AbCdEfGhIjk", portada: "fotos/..." }
  videos: [
    { archivo: "videos/tour.mp4", portada: "fotos/exterior-05.webp" }
  ],

  // Publicación de Instagram que se ve dentro de la página. Las demás están en
  // PUBLICACIONES, al final de textos.js. Vacío = queda solo la lista.
  instagram: "DbynCOrnU6x",

  // Mientras esté en true, "npm run publicar" se detiene.
  // Cámbialo a false cuando todo esté revisado.
  borrador: false,

  // Monedas disponibles y valores de respaldo por 1 USD. En el sitio
  // publicado se actualizan solos; estos se usan si esa consulta falla.
  tasas: { fecha: "2026-12-28", USD: 1, CLP: 1015.18, EUR: 0.9338, GBP: 0.7813 }
};
