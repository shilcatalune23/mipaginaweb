/* ============================================================
   Atelier Aurora — interfaz: galería, filtros y editor.
   ============================================================ */
(function () {
  'use strict';

  const V = window.Vestidos;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.prototype.slice.call((ctx || document).querySelectorAll(sel));

  const CLAVE = 'atelier.disenos.v1';

  let filtro = 'todas';
  let guardados = cargarGuardados();
  let actual = null;          // diseño que se está editando
  let guardandoId = null;     // id del diseño guardado que se edita (si es uno propio)
  let ultimoFoco = null;

  /* ---------------- Persistencia ---------------- */
  function cargarGuardados() {
    try {
      const texto = localStorage.getItem(CLAVE);
      const lista = texto ? JSON.parse(texto) : [];
      return Array.isArray(lista) ? lista : [];
    } catch (e) {
      return [];
    }
  }
  function persistir() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(guardados));
    } catch (e) { /* sin almacenamiento: la página sigue funcionando */ }
  }

  /* ---------------- Aviso flotante ---------------- */
  let temporizadorAviso = null;
  function aviso(mensaje) {
    const caja = $('#aviso');
    caja.textContent = mensaje;
    caja.classList.add('visible');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => caja.classList.remove('visible'), 3200);
  }

  /* ---------------- Filtros ---------------- */
  function dibujarFiltros() {
    const contenedor = $('#filtros');
    const opciones = [{ clave: 'todas', etiqueta: 'Todos' }].concat(
      Object.keys(V.CATEGORIAS).map((c) => ({ clave: c, etiqueta: V.CATEGORIAS[c] }))
    );
    if (guardados.length) {
      opciones.push({ clave: 'guardados', etiqueta: 'Mis diseños (' + guardados.length + ')' });
    }

    contenedor.innerHTML = opciones.map((o) =>
      '<button type="button" class="pildora' + (filtro === o.clave ? ' activa' : '') +
      '" data-filtro="' + o.clave + '" aria-pressed="' + (filtro === o.clave) + '">' +
      o.etiqueta + '</button>'
    ).join('');
  }

  /* ---------------- Tarjetas ---------------- */
  function tarjetaModelo(m) {
    const svg = V.dibujar(m);
    return (
      '<article class="tarjeta" data-categoria="' + m.categoria + '">' +
        '<div class="lienzo">' + svg + '</div>' +
        '<div class="datos">' +
          '<span class="etiqueta">' + V.CATEGORIAS[m.categoria] + '</span>' +
          '<h3>' + m.nombre + '</h3>' +
          '<p>' + m.descripcion + '</p>' +
          '<button type="button" class="boton" data-disenar="' + m.id + '">Diseñar</button>' +
        '</div>' +
      '</article>'
    );
  }

  function tarjetaGuardado(g) {
    const svg = V.dibujar(g.diseno);
    return (
      '<article class="tarjeta" data-categoria="guardado">' +
        '<div class="lienzo">' + svg + '</div>' +
        '<div class="datos">' +
          '<span class="etiqueta etiqueta-propia">Mi diseño</span>' +
          '<h3>' + g.diseno.nombre + '</h3>' +
          '<p>' + (V.SILUETAS[g.diseno.silueta] || {}).nombre +
            ' · ' + (V.LARGOS[g.diseno.largo] || {}).nombre +
            ' · ' + (V.TEXTURAS[g.diseno.textura] || {}).nombre + '</p>' +
          '<div class="acciones">' +
            '<button type="button" class="boton" data-editar="' + g.id + '">Seguir diseñando</button>' +
            '<button type="button" class="boton boton-suave" data-borrar="' + g.id + '">Borrar</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function dibujarGaleria() {
    const galeria = $('#galeria');
    let lista = V.MODELOS;

    if (filtro === 'guardados') {
      galeria.innerHTML = guardados.length
        ? guardados.map(tarjetaGuardado).join('')
        : '<p class="vacio">Todavía no guardaste ningún diseño. Abrí un modelo y tocá «Guardar en mis diseños».</p>';
      $('#contador').textContent = guardados.length + ' de tus diseños';
      return;
    }

    if (filtro !== 'todas') {
      lista = lista.filter((m) => m.categoria === filtro);
    }
    galeria.innerHTML = lista.map(tarjetaModelo).join('');
    $('#contador').textContent = lista.length + ' modelo' + (lista.length === 1 ? '' : 's');
  }

  /* ---------------- Chips del editor ---------------- */
  function chips(contenedor, mapa, campo, etiqueta) {
    contenedor.innerHTML = Object.keys(mapa).map((clave) =>
      '<button type="button" class="chip" data-campo="' + campo + '" data-valor="' + clave +
      '" title="' + etiqueta + ': ' + mapa[clave].nombre + '">' + mapa[clave].nombre + '</button>'
    ).join('');
  }

  function marcarChips() {
    $$('.chip').forEach((c) => {
      const activo = String(actual[c.dataset.campo]) === c.dataset.valor;
      c.classList.toggle('activo', activo);
      c.setAttribute('aria-pressed', activo);
    });
    $$('#edPaleta .muestra').forEach((m) => {
      m.classList.toggle('activo', m.dataset.color.toLowerCase() === String(actual.color).toLowerCase());
    });
    $('#edColor').value = actual.color;
  }

  function refrescar() {
    $('#lienzoEditor').innerHTML = V.dibujar(actual);
    $('#edTitulo').textContent = actual.nombre;
    marcarChips();
  }

  /* ---------------- Editor ---------------- */
  function abrirEditor(diseno, idGuardado) {
    actual = Object.assign({}, diseno);
    guardandoId = idGuardado || null;
    ultimoFoco = document.activeElement;
    $('#modal').hidden = false;
    document.body.classList.add('sin-scroll');
    refrescar();
    const botonCerrar = $('.cerrar', $('#modal'));
    if (botonCerrar) botonCerrar.focus();
  }

  function cerrarEditor() {
    $('#modal').hidden = true;
    document.body.classList.remove('sin-scroll');
    actual = null;
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  /* ---------------- Descargas ---------------- */
  function nombreArchivo(sufijo) {
    const base = (actual.nombre || 'vestido')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'vestido';
    return 'atelier-' + base + (sufijo ? '-' + sufijo : '');
  }

  function descargarBlob(blob, nombre) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function svgTexto() {
    return V.dibujar(actual, { fondo: true, sombra: true });
  }

  function descargarSVG() {
    descargarBlob(new Blob([svgTexto()], { type: 'image/svg+xml;charset=utf-8' }),
      nombreArchivo() + '.svg');
    aviso('SVG descargado.');
  }

  function descargarPNG() {
    const svg = svgTexto();
    const imagen = new Image();
    imagen.onload = function () {
      const lienzo = document.createElement('canvas');
      lienzo.width = 1200;
      lienzo.height = 1800;
      const ctx = lienzo.getContext('2d');
      ctx.fillStyle = '#faf5ee';
      ctx.fillRect(0, 0, lienzo.width, lienzo.height);
      ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      lienzo.toBlob(function (blob) {
        if (blob) {
          descargarBlob(blob, nombreArchivo() + '.png');
          aviso('PNG descargado.');
        } else {
          aviso('No se pudo generar el PNG. Probá con la descarga SVG.');
        }
      }, 'image/png');
    };
    imagen.onerror = function () {
      aviso('El navegador bloqueó la imagen. Usá la descarga SVG.');
    };
    imagen.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* ---------------- Guardar en «Mis diseños» ---------------- */
  function guardarDiseno() {
    const nombre = (actual.nombre || '').trim() || 'Diseño sin nombre';
    const diseno = Object.assign({}, actual, { nombre: nombre });
    const nuevo = {
      id: 'd' + Date.now().toString(36),
      diseno: diseno
    };
    if (guardandoId) {
      const i = guardados.findIndex((g) => g.id === guardandoId);
      if (i >= 0) { guardados[i].diseno = diseno; guardados[i].id = guardandoId; }
      else { guardados.unshift(nuevo); }
    } else {
      guardados.unshift(nuevo);
    }
    persistir();
    dibujarFiltros();
    if (filtro === 'guardados') dibujarGaleria();
    aviso('«' + nombre + '» guardado en tus diseños.');
  }

  /* ---------------- Eventos ---------------- */
  function conectarEventos() {
    /* filtros */
    $('#filtros').addEventListener('click', function (e) {
      const boton = e.target.closest('[data-filtro]');
      if (!boton) return;
      filtro = boton.dataset.filtro;
      dibujarFiltros();
      dibujarGaleria();
    });

    /* botones de las tarjetas */
    $('#galeria').addEventListener('click', function (e) {
      const disenar = e.target.closest('[data-disenar]');
      if (disenar) {
        const modelo = V.MODELOS.find((m) => m.id === disenar.dataset.disenar);
        if (modelo) abrirEditor(modelo, null);
        return;
      }
      const editar = e.target.closest('[data-editar]');
      if (editar) {
        const g = guardados.find((x) => x.id === editar.dataset.editar);
        if (g) abrirEditor(g.diseno, g.id);
        return;
      }
      const borrar = e.target.closest('[data-borrar]');
      if (borrar) {
        const id = borrar.dataset.borrar;
        guardados = guardados.filter((x) => x.id !== id);
        persistir();
        dibujarFiltros();
        dibujarGaleria();
        aviso('Diseño borrado.');
      }
    });

    /* chips del editor */
    $('#modal').addEventListener('click', function (e) {
      const chip = e.target.closest('.chip');
      if (chip && actual) {
        actual[chip.dataset.campo] = chip.dataset.valor;
        refrescar();
        return;
      }
      const muestra = e.target.closest('#edPaleta .muestra');
      if (muestra && actual) {
        actual.color = muestra.dataset.color;
        refrescar();
        return;
      }
      if (e.target.closest('[data-cerrar]')) { cerrarEditor(); return; }
      if (e.target.closest('#btnAzar')) {
        const azar = V.aleatorio();
        actual = Object.assign({}, actual, azar, { nombre: actual.nombre });
        refrescar();
        aviso('Combinación al azar. Ajustá lo que quieras.');
        return;
      }
      if (e.target.closest('#btnGuardar')) { guardarDiseno(); return; }
      if (e.target.closest('#btnSvg')) { descargarSVG(); return; }
      if (e.target.closest('#btnPng')) { descargarPNG(); return; }
      if (e.target.closest('#btnReiniciar')) {
        actual = { silueta: 'evase', largo: 'midi', escote: 'redondo', manga: 'sin',
                   textura: 'liso', color: V.COLOR_POR_DEFECTO, nombre: actual.nombre };
        refrescar();
        aviso('Modelo base restablecido.');
      }
    });

    /* color libre y nombre */
    $('#edColor').addEventListener('input', function () {
      if (!actual) return;
      actual.color = this.value;
      refrescar();
    });

    $('#edNombre').addEventListener('input', function () {
      if (!actual) return;
      actual.nombre = this.value;
      $('#edTitulo').textContent = this.value || 'Sin nombre';
    });

    /* teclado */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#modal').hidden) cerrarEditor();
    });
  }

  /* ---------------- Arranque ---------------- */
  function iniciar() {
    if (!window.Vestidos) {
      document.body.insertAdjacentHTML('afterbegin',
        '<p class="error">No se pudo cargar el dibujante de vestidos (js/vestidos.js).</p>');
      return;
    }

    dibujarFiltros();
    dibujarGaleria();

    chips($('#edSilueta'), V.SILUETAS, 'silueta', 'Silueta');
    chips($('#edLargo'), V.LARGOS, 'largo', 'Largo');
    chips($('#edEscote'), V.ESCOTES, 'escote', 'Escote');
    chips($('#edManga'), V.MANGAS, 'manga', 'Manga');
    chips($('#edTextura'), V.TEXTURAS, 'textura', 'Textura');

    $('#edPaleta').innerHTML = V.PALETA.map((c) =>
      '<button type="button" class="muestra" data-color="' + c.hex + '" style="--c:' + c.hex +
      '" aria-label="' + c.nombre + '" title="' + c.nombre + '"></button>'
    ).join('');

    conectarEventos();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
