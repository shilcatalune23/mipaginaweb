/* ============================================================
   Atelier Aurora — motor de dibujo de vestidos en SVG
   Cada vestido se arma con formas paramétricas: silueta, largo,
   escote, manga, color y textura. Sin librerías ni internet.
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------------- Paleta de colores ---------------- */
  const PALETA = [
    { nombre: 'Marfil',    hex: '#f4ead9' },
    { nombre: 'Blanco',    hex: '#fcfbf8' },
    { nombre: 'Champagne', hex: '#e7d3b6' },
    { nombre: 'Rosa',      hex: '#e4b8bf' },
    { nombre: 'Coral',     hex: '#e8836b' },
    { nombre: 'Lavanda',   hex: '#c9bede' },
    { nombre: 'Menta',     hex: '#b7d8c5' },
    { nombre: 'Vino',      hex: '#7c2b3b' },
    { nombre: 'Esmeralda', hex: '#2f6b52' },
    { nombre: 'Azul',      hex: '#2f4a72' },
    { nombre: 'Negro',     hex: '#241f1d' },
    { nombre: 'Oro',       hex: '#c2a05a' }
  ];

  const COLOR_POR_DEFECTO = '#e4b8bf';

  /* ---------------- Siluetas ----------------
     Medidas en unidades del lienzo (240 x 360), medio ancho. */
  const SILUETAS = {
    evase:    { nombre: 'Evasé',    cintura: 30, cadera: 34, rodilla: 45, bajo: 62 },
    princesa: { nombre: 'Princesa', cintura: 30, cadera: 37, rodilla: 73, bajo: 96 },
    recto:    { nombre: 'Recto',    cintura: 29, cadera: 31, rodilla: 32, bajo: 35 },
    sirena:   { nombre: 'Sirena',   cintura: 29, cadera: 31, rodilla: 32, bajo: 62 },
    trompeta: { nombre: 'Trompeta', cintura: 29, cadera: 32, rodilla: 40, bajo: 64 },
    imperio:  { nombre: 'Imperio',  cintura: 30, cadera: 37, rodilla: 57, bajo: 77, cinturaAlta: true }
  };

  /* ---------------- Largos ---------------- */
  const LARGOS = {
    mini: { nombre: 'Mini',  hemY: 218 },
    midi: { nombre: 'Midi',  hemY: 272 },
    maxi: { nombre: 'Largo', hemY: 322 }
  };

  /* ---------------- Escotes ---------------- */
  const ESCOTES = {
    redondo:  { nombre: 'Redondo',           hombros: true,  cuelloX: 15, cuelloY: 48, dip: 20 },
    corazon:  { nombre: 'Corazón',           hombros: true,  cuelloX: 16, cuelloY: 46, dip: 30 },
    palabra:  { nombre: 'Palabra de honor',  hombros: false, topY: 82, dip: 9 },
    halter:   { nombre: 'Halter',            hombros: true,  cuelloX: 9,  cuelloY: 46, dip: 26 },
    cuadrado: { nombre: 'Cuadrado',          hombros: true,  cuelloX: 12, cuelloY: 50, dip: 8 }
  };

  /* ---------------- Mangas ---------------- */
  const MANGAS = {
    sin:      { nombre: 'Sin manga' },
    corta:    { nombre: 'Manga corta' },
    larga:    { nombre: 'Manga larga' },
    globo:    { nombre: 'Manga globo' },
    japonesa: { nombre: 'Manga japonesa' }
  };

  /* ---------------- Texturas ---------------- */
  const TEXTURAS = {
    liso:    { nombre: 'Liso' },
    lunares: { nombre: 'Lunares' },
    rayas:   { nombre: 'Rayas' },
    encaje:  { nombre: 'Encaje' },
    petalos: { nombre: 'Pétalos' },
    cuadros: { nombre: 'Cuadros' }
  };

  /* ---------------- Modelos de la galería ---------------- */
  const MODELOS = [
    { id: 'aurora', nombre: 'Aurora', categoria: 'novia',
      descripcion: 'Princesa de encaje con escote corazón. El clásico que nunca falla.',
      silueta: 'princesa', largo: 'maxi', escote: 'corazon', manga: 'sin', textura: 'encaje', color: '#f4ead9' },

    { id: 'vera', nombre: 'Vera', categoria: 'novia',
      descripcion: 'Sirena palabra de honor, limpia y minimalista.',
      silueta: 'sirena', largo: 'maxi', escote: 'palabra', manga: 'sin', textura: 'liso', color: '#fcfbf8' },

    { id: 'renata', nombre: 'Renata', categoria: 'novia',
      descripcion: 'Evasé midi en champagne con cuadros delicados.',
      silueta: 'evase', largo: 'midi', escote: 'cuadrado', manga: 'corta', textura: 'cuadros', color: '#e7d3b6' },

    { id: 'camila', nombre: 'Camila', categoria: 'coctel',
      descripcion: 'Mini evasé color vino con lunares: coqueta y liviana.',
      silueta: 'evase', largo: 'mini', escote: 'redondo', manga: 'corta', textura: 'lunares', color: '#7c2b3b' },

    { id: 'julia', nombre: 'Julia', categoria: 'coctel',
      descripcion: 'Recto negro de manga larga, para la noche.',
      silueta: 'recto', largo: 'midi', escote: 'halter', manga: 'larga', textura: 'liso', color: '#241f1d' },

    { id: 'sofia', nombre: 'Sofía', categoria: 'coctel',
      descripcion: 'Recto mini coral, fresco y directo.',
      silueta: 'recto', largo: 'mini', escote: 'redondo', manga: 'sin', textura: 'liso', color: '#e8836b' },

    { id: 'luna', nombre: 'Luna', categoria: 'gala',
      descripcion: 'Princesa azul con escote corazón y caída amplia.',
      silueta: 'princesa', largo: 'maxi', escote: 'corazon', manga: 'sin', textura: 'liso', color: '#2f4a72' },

    { id: 'olivia', nombre: 'Olivia', categoria: 'gala',
      descripcion: 'Trompeta esmeralda con encaje palabra de honor.',
      silueta: 'trompeta', largo: 'maxi', escote: 'palabra', manga: 'sin', textura: 'encaje', color: '#2f6b52' },

    { id: 'valentina', nombre: 'Valentina', categoria: 'gala',
      descripcion: 'Sirena dorada midi, halter y espalda al aire.',
      silueta: 'sirena', largo: 'midi', escote: 'halter', manga: 'sin', textura: 'liso', color: '#c2a05a' },

    { id: 'martina', nombre: 'Martina', categoria: 'fiesta',
      descripcion: 'Imperio lavanda con pétalos: suelto y romántico.',
      silueta: 'imperio', largo: 'maxi', escote: 'corazon', manga: 'globo', textura: 'petalos', color: '#c9bede' },

    { id: 'azul', nombre: 'Azul', categoria: 'fiesta',
      descripcion: 'Princesa menta midi con lunares y manga japonesa.',
      silueta: 'princesa', largo: 'midi', escote: 'redondo', manga: 'japonesa', textura: 'lunares', color: '#b7d8c5' },

    { id: 'emma', nombre: 'Emma', categoria: 'casual',
      descripcion: 'Evasé midi arena a rayas, con manga corta.',
      silueta: 'evase', largo: 'midi', escote: 'cuadrado', manga: 'corta', textura: 'rayas', color: '#e7d3b6' }
  ];

  const CATEGORIAS = {
    novia: 'Novia',
    coctel: 'Cóctel',
    gala: 'Gala',
    fiesta: 'Fiesta',
    casual: 'Casual'
  };

  /* ---------------- Utilidades ---------------- */
  let contador = 0;
  const nuevoId = () => 'v' + (++contador).toString(36) + Math.random().toString(36).slice(2, 6);
  const n = (v) => Math.round(v * 10) / 10;

  /* Curva cerrada de Catmull-Rom convertida a bézier cúbica. */
  function pathCerrado(pts) {
    const L = pts.length;
    if (L < 3) return '';
    let d = 'M' + n(pts[0][0]) + ',' + n(pts[0][1]);
    for (let i = 0; i < L; i++) {
      const p0 = pts[(i - 1 + L) % L];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % L];
      const p3 = pts[(i + 2) % L];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += 'C' + n(c1x) + ',' + n(c1y) + ' ' + n(c2x) + ',' + n(c2y) +
           ' ' + n(p2[0]) + ',' + n(p2[1]);
    }
    return d + 'Z';
  }

  function luminancia(hex) {
    const h = String(hex || '').replace('#', '');
    const completo = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const num = parseInt(completo, 16);
    if (!isFinite(num)) return 0.5;
    const r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  /* ---------------- Texturas (patrones SVG) ---------------- */
  function patron(id, textura, tinta) {
    const c = tinta;
    const cabeza = (ancho, alto) =>
      '<pattern id="' + id + '" width="' + ancho + '" height="' + alto +
      '" patternUnits="userSpaceOnUse">';

    switch (textura) {
      case 'lunares':
        return cabeza(18, 18) +
          '<circle cx="5" cy="5" r="2.1" fill="' + c + '"/>' +
          '<circle cx="14" cy="14" r="2.1" fill="' + c + '"/>' +
          '</pattern>';
      case 'rayas':
        return cabeza(14, 14) +
          '<path d="M-2,4 L4,-2 M0,14 L14,0 M10,16 L16,10" stroke="' + c +
          '" stroke-width="2.6" fill="none"/>' +
          '</pattern>';
      case 'encaje':
        return cabeza(20, 20) +
          '<path d="M0,10 L10,0 L20,10 L10,20 Z" fill="none" stroke="' + c +
          '" stroke-width="1.1"/>' +
          '<circle cx="10" cy="10" r="1.5" fill="' + c + '"/>' +
          '</pattern>';
      case 'petalos':
        return cabeza(22, 22) +
          '<ellipse cx="7" cy="7" rx="5" ry="2.4" fill="' + c +
          '" transform="rotate(-30 7 7)"/>' +
          '<ellipse cx="16" cy="16" rx="5" ry="2.4" fill="' + c +
          '" transform="rotate(30 16 16)"/>' +
          '</pattern>';
      case 'cuadros':
        return cabeza(18, 18) +
          '<path d="M0,0 H18 M0,9 H18 M0,0 V18 M9,0 V18" stroke="' + c +
          '" stroke-width="1.3" fill="none"/>' +
          '</pattern>';
      default:
        return '';
    }
  }

  /* ---------------- Geometría: falda ---------------- */
  function medidasFalda(d) {
    const sil = SILUETAS[d.silueta] || SILUETAS.evase;
    const lar = LARGOS[d.largo] || LARGOS.maxi;
    const yCintura = sil.cinturaAlta ? 112 : 134;
    const hemY = lar.hemY;
    const yCadera = Math.min(yCintura + 48, hemY - 42);
    const yRodilla = Math.min(yCadera + 60, hemY - 16);
    return { sil, yCintura, hemY, yCadera, yRodilla };
  }

  function pathFalda(d) {
    const m = medidasFalda(d);
    const derecha = [
      [120 + m.sil.cintura, m.yCintura],
      [120 + m.sil.cadera, m.yCadera],
      [120 + m.sil.rodilla, m.yRodilla],
      [120 + m.sil.bajo, m.hemY]
    ];
    const izquierda = derecha.slice().reverse().map((p) => [240 - p[0], p[1]]);
    return pathCerrado([
      ...derecha,
      [120, m.hemY + 3],
      ...izquierda,
      [120, m.yCintura - 4]
    ]);
  }

  /* ---------------- Geometría: corpiño ---------------- */
  function pathCorpino(d) {
    const m = medidasFalda(d);
    const esc = ESCOTES[d.escote] || ESCOTES.redondo;
    const w = m.sil.cintura;
    const yC = m.yCintura;

    if (!esc.hombros) {
      const topY = esc.topY || 82;
      const derecha = [
        [120 + w, yC],
        [120 + w + 6, (yC + topY) / 2],
        [120 + 37, topY]
      ];
      const izquierda = derecha.slice().reverse().map((p) => [240 - p[0], p[1]]);
      return pathCerrado([
        ...derecha,
        [120, topY + esc.dip],
        ...izquierda,
        [120, yC + 8]
      ]);
    }

    const derecha = [
      [120 + w, yC],
      [120 + w + 2, yC - (yC - 80) * 0.45],
      [120 + 37, 80],
      [120 + 31, 62],
      [120 + esc.cuelloX, esc.cuelloY]
    ];
    const izquierda = derecha.slice().reverse().map((p) => [240 - p[0], p[1]]);
    return pathCerrado([
      ...derecha,
      [120, esc.cuelloY + esc.dip],
      ...izquierda,
      [120, yC + 8]
    ]);
  }

  /* ---------------- Geometría: mangas ---------------- */
  function pathMangas(d) {
    const m = medidasFalda(d);
    const tipo = MANGAS[d.manga] ? d.manga : 'sin';
    if (tipo === 'sin') return '';

    if (tipo === 'corta') {
      return (
        '<ellipse cx="76" cy="86" rx="14" ry="23" transform="rotate(-8 76 86)"/>' +
        '<ellipse cx="164" cy="86" rx="14" ry="23" transform="rotate(8 164 86)"/>'
      );
    }
    if (tipo === 'globo') {
      return '<circle cx="72" cy="88" r="21"/><circle cx="168" cy="88" r="21"/>';
    }
    if (tipo === 'japonesa') {
      return (
        '<path d="M86,60 L56,66 L48,120 L84,120 Z"/>' +
        '<path d="M154,60 L184,66 L192,120 L156,120 Z"/>'
      );
    }
    /* manga larga: baja por el costado hasta la cadera */
    const finY = m.yCintura + 46;
    const der = 'M' + n(120 + 37) + ',74 C' + n(120 + 52) + ',90 ' +
      n(120 + 56) + ',120 ' + n(120 + 52) + ',' + n(finY) +
      ' L' + n(120 + 40) + ',' + n(finY + 4) +
      ' C' + n(120 + 44) + ',' + n(finY - 40) + ' ' +
      n(120 + 41) + ',100 ' + n(120 + 30) + ',88 Z';
    const izq = 'M' + n(120 - 37) + ',74 C' + n(120 - 52) + ',90 ' +
      n(120 - 56) + ',120 ' + n(120 - 52) + ',' + n(finY) +
      ' L' + n(120 - 40) + ',' + n(finY + 4) +
      ' C' + n(120 - 44) + ',' + n(finY - 40) + ' ' +
      n(120 - 41) + ',100 ' + n(120 - 30) + ',88 Z';
    return '<path d="' + der + '"/><path d="' + izq + '"/>';
  }

  /* ---------------- Dibujo completo ---------------- */
  function dibujar(diseno, opciones) {
    const d = Object.assign({
      silueta: 'evase', largo: 'midi', escote: 'redondo',
      manga: 'sin', textura: 'liso', color: COLOR_POR_DEFECTO,
      nombre: 'Diseño'
    }, diseno || {});

    const op = Object.assign({ fondo: true, sombra: true }, opciones || {});
    const id = nuevoId();
    const m = medidasFalda(d);

    const color = /^#[0-9a-f]{3,8}$/i.test(String(d.color)) ? d.color : COLOR_POR_DEFECTO;
    const claro = luminancia(color) > 0.62;
    const tinta = claro ? 'rgba(40,32,28,' : 'rgba(255,255,255,';
    const tintaPatron = tinta + (claro ? '0.32' : '0.55') + ')';
    const patronId = 'pat-' + id;

    const defs =
      '<defs>' +
        '<linearGradient id="vol-' + id + '" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#000" stop-opacity="0.18"/>' +
          '<stop offset="0.3" stop-color="#fff" stop-opacity="0.26"/>' +
          '<stop offset="0.55" stop-color="#fff" stop-opacity="0.05"/>' +
          '<stop offset="1" stop-color="#000" stop-opacity="0.22"/>' +
        '</linearGradient>' +
        '<linearGradient id="luz-' + id + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#fff" stop-opacity="0.3"/>' +
          '<stop offset="0.45" stop-color="#fff" stop-opacity="0"/>' +
          '<stop offset="1" stop-color="#000" stop-opacity="0.16"/>' +
        '</linearGradient>' +
        '<radialGradient id="halo-' + id + '" cx="0.5" cy="0.42" r="0.62">' +
          '<stop offset="0" stop-color="#fdf6ec"/>' +
          '<stop offset="1" stop-color="#f0e2d3"/>' +
        '</radialGradient>' +
        patron(patronId, d.textura, tintaPatron) +
      '</defs>';

    const fondo = op.fondo
      ? '<rect x="0" y="0" width="240" height="360" fill="url(#halo-' + id + ')"/>'
      : '';

    const sombra = op.sombra
      ? '<ellipse cx="120" cy="' + n(m.hemY + 8) + '" rx="' + n(m.sil.bajo + 6) +
        '" ry="10" fill="#3a2a22" opacity="0.1"/>'
      : '';

    /* Centrado vertical: cada vestido queda equilibrado en su lienzo. */
    const arriba = (ESCOTES[d.escote] || ESCOTES.redondo).hombros
      ? 45
      : ((ESCOTES[d.escote] || ESCOTES.redondo).topY || 82);
    const alto = m.hemY + 3 - arriba;
    const dy = (360 - alto) / 2 - arriba;

    const falda = pathFalda(d);
    const corpino = pathCorpino(d);

    /* Cada pieza lleva: color base, textura, volumen y luz. */
    const piezas = (path) =>
      '<path d="' + path + '" fill="' + color + '"/>' +
      (d.textura !== 'liso'
        ? '<path d="' + path + '" fill="url(#' + patronId + ')"/>'
        : '') +
      '<path d="' + path + '" fill="url(#vol-' + id + ')"/>' +
      '<path d="' + path + '" fill="url(#luz-' + id + ')"/>' +
      '<path d="' + path + '" fill="none" stroke="rgba(38,28,24,0.18)" stroke-width="1.2"/>';

    const mangas = pathMangas(d);

    const cuerpo =
      (mangas ? '<g fill="' + color + '" stroke="rgba(38,28,24,0.16)" stroke-width="1">' +
        mangas + '</g>' : '') +
      piezas(falda) +
      piezas(corpino) +
      /* cintura: línea suave que marca el talle */
      '<path d="M' + n(120 - m.sil.cintura) + ',' + n(m.yCintura) +
        ' C' + n(120 - 16) + ',' + n(m.yCintura + 7) + ' ' +
        n(120 + 16) + ',' + n(m.yCintura + 7) + ' ' +
        n(120 + m.sil.cintura) + ',' + n(m.yCintura) +
        '" fill="none" stroke="rgba(38,28,24,0.16)" stroke-width="1.4"/>';

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360" ' +
      'role="img" aria-label="' + escapar(d.nombre || 'Vestido') + '" ' +
      'class="vestido-svg">' +
      defs + fondo + '<g transform="translate(0,' + n(dy) + ')">' +
      sombra + cuerpo + '</g>' + '</svg>'
    );
  }

  function escapar(txt) {
    return String(txt).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  /* ---------------- Diseño al azar ---------------- */
  function aleatorio() {
    const el = (obj) => {
      const claves = Object.keys(obj);
      return claves[Math.floor(Math.random() * claves.length)];
    };
    return {
      nombre: 'Diseño nuevo',
      silueta: el(SILUETAS),
      largo: el(LARGOS),
      escote: el(ESCOTES),
      manga: el(MANGAS),
      textura: el(TEXTURAS),
      color: PALETA[Math.floor(Math.random() * PALETA.length)].hex
    };
  }

  global.Vestidos = {
    PALETA, SILUETAS, LARGOS, ESCOTES, MANGAS, TEXTURAS,
    MODELOS, CATEGORIAS, COLOR_POR_DEFECTO,
    dibujar, aleatorio, luminancia
  };
})(window);
