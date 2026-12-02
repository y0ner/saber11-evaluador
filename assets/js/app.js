/**
 * Controlador de la interfaz web del Evaluador Saber 11.
 * Conecta el esquema v2 de cuadernillos con la lógica pura (`calificar.js` y `almacen.js`).
 */

import { calificar, desglose, esRespuestaValida } from './calificar.js';
import {
  cargarEstado,
  guardarEstado,
  cargarUltimo,
  guardarUltimo,
  cargarTema,
  guardarTema,
  migrarLegado,
} from './almacen.js';

const ORDEN_AREAS = [
  'Lectura Crítica',
  'Matemáticas',
  'Sociales y Ciudadanas',
  'Ciencias Naturales',
  'Inglés',
];

const TEMAS = ['system', 'light', 'dark'];
const ETIQUETAS_TEMA = {
  system: 'Sistema',
  light: 'Claro',
  dark: 'Oscuro',
};

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Crea un icono SVG en línea con trazo uniforme de 1.75 px.
 * @param {'play'|'pause'|'flag'|'flagFilled'|'sun'|'moon'|'system'|'check'|'x'|'minus'} tipo
 * @returns {SVGSVGElement}
 */
function crearIcono(tipo) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const agregar = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    svg.appendChild(el);
  };

  if (tipo === 'play') {
    agregar('polygon', { points: '7 5 19 12 7 19 7 5', fill: 'currentColor', stroke: 'none' });
  } else if (tipo === 'pause') {
    agregar('rect', { x: '6', y: '5', width: '4', height: '14', rx: '1', fill: 'currentColor', stroke: 'none' });
    agregar('rect', { x: '14', y: '5', width: '4', height: '14', rx: '1', fill: 'currentColor', stroke: 'none' });
  } else if (tipo === 'flag' || tipo === 'flagFilled') {
    agregar('path', {
      d: 'M6 4h12v16l-6-4-6 4V4z',
      fill: tipo === 'flagFilled' ? 'currentColor' : 'none',
    });
  } else if (tipo === 'sun') {
    agregar('circle', { cx: '12', cy: '12', r: '4' });
    agregar('path', { d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41' });
  } else if (tipo === 'moon') {
    agregar('path', { d: 'M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646z' });
  } else if (tipo === 'system') {
    agregar('circle', { cx: '12', cy: '12', r: '9' });
    agregar('path', { d: 'M12 3v18a9 9 0 0 0 0-18z', fill: 'currentColor', stroke: 'none' });
  } else if (tipo === 'check') {
    agregar('polyline', { points: '20 6 9 17 4 12' });
  } else if (tipo === 'x') {
    agregar('path', { d: 'M18 6L6 18M6 6l12 12' });
  } else if (tipo === 'minus') {
    agregar('line', { x1: '5', y1: '12', x2: '19', y2: '12' });
  }

  return svg;
}

function obtenerStorageSeguro() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function formatearTiempo(totalSegundos) {
  const seg = Math.max(0, Math.floor(Number(totalSegundos) || 0));
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = seg % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

function extraerDominio(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function agruparYOrdenarCuadernillos(booklets) {
  const indexados = booklets.map((b, idx) => ({ booklet: b, idx }));
  const grupos = new Map();

  for (const area of ORDEN_AREAS) {
    grupos.set(area, []);
  }

  for (const item of indexados) {
    const area = item.booklet.area || 'Otros';
    if (!grupos.has(area)) grupos.set(area, []);
    grupos.get(area).push(item);
  }

  const salida = [];
  for (const [area, lista] of grupos.entries()) {
    if (lista.length === 0) continue;
    lista.sort((a, b) => {
      const anioA = Number(a.booklet.year) || 0;
      const anioB = Number(b.booklet.year) || 0;
      if (anioB !== anioA) return anioB - anioA;
      return a.idx - b.idx;
    });
    salida.push({
      area,
      booklets: lista.map((item) => item.booklet),
    });
  }

  return salida;
}

function limpiarBaseLegada() {
  if (typeof window.indexedDB?.deleteDatabase !== 'function') return;
  try {
    window.indexedDB.deleteDatabase('Saber11_DB');
  } catch {
    return;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const storage = obtenerStorageSeguro();

  const loadingBanner = document.getElementById('state-loading');
  const errorBanner = document.getElementById('state-error');
  const workspaceContent = document.getElementById('workspace-content');
  const mobileBar = document.getElementById('mobile-bar');
  const bookletSelect = document.getElementById('cuadernillo-select');

  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeIconSlot = document.getElementById('theme-icon-slot');
  const themeLabelEl = document.getElementById('theme-label');

  // Estado del tema (disponible incluso si falla la carga de datos)
  let temaActual = cargarTema(storage);

  function aplicarTema(tema) {
    temaActual = TEMAS.includes(tema) ? tema : 'system';
    if (temaActual === 'light' || temaActual === 'dark') {
      document.documentElement.setAttribute('data-theme', temaActual);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    themeIconSlot.replaceChildren(
      crearIcono(temaActual === 'light' ? 'sun' : temaActual === 'dark' ? 'moon' : 'system')
    );
    themeLabelEl.textContent = ETIQUETAS_TEMA[temaActual];
    themeToggleBtn.setAttribute(
      'aria-label',
      `Tema actual: ${ETIQUETAS_TEMA[temaActual]}. Cambiar tema`
    );
  }

  aplicarTema(temaActual);
  themeToggleBtn.addEventListener('click', () => {
    const siguiente = TEMAS[(TEMAS.indexOf(temaActual) + 1) % TEMAS.length];
    aplicarTema(siguiente);
    guardarTema(storage, siguiente);
  });

  // Validar carga de datos globales
  const datos = window.CUADERNILLOS_DATA;
  const booklets =
    datos && Array.isArray(datos.booklets)
      ? datos.booklets.filter((b) => b && typeof b.id === 'string' && Array.isArray(b.questions))
      : [];

  loadingBanner.classList.add('hidden');

  if (booklets.length === 0) {
    errorBanner.classList.remove('hidden');
    bookletSelect.innerHTML = '';
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'Sin cuadernillos disponibles';
    bookletSelect.appendChild(opt);
    return;
  }

  // Migración del formato v1 y limpieza de la base IndexedDB obsoleta
  migrarLegado(storage, booklets);
  limpiarBaseLegada();

  // Referencias del DOM principal
  const introLine = document.getElementById('intro-line');
  const activeBookletTitle = document.getElementById('active-booklet-title');
  const activeBookletEdition = document.getElementById('active-booklet-edition');
  const officialPdfLink = document.getElementById('official-pdf-link');
  const officialPdfDomain = document.getElementById('official-pdf-domain');
  const saveStatusEl = document.getElementById('save-status');
  const saveStatusText = document.getElementById('save-status-text');

  const answeredCountEl = document.getElementById('answered-count');
  const totalCountEl = document.getElementById('total-count');
  const flaggedCountEl = document.getElementById('flagged-count');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');

  const timerDisplay = document.getElementById('timer-display');
  const timerToggleBtn = document.getElementById('timer-toggle-btn');
  const timerToggleIcon = document.getElementById('timer-toggle-icon');
  const timerResetBtn = document.getElementById('timer-reset-btn');

  const tabGrid = document.getElementById('tab-grid');
  const tabFocus = document.getElementById('tab-focus');
  const gridFilterGroup = document.getElementById('grid-filter-group');
  const clearBtn = document.getElementById('clear-btn');
  const gradeBtn = document.getElementById('grade-btn');
  const mobileClearBtn = document.getElementById('mobile-clear-btn');
  const mobileGradeBtn = document.getElementById('mobile-grade-btn');
  const mobileAnsCount = document.getElementById('mobile-ans-count');
  const mobileTotalCount = document.getElementById('mobile-total-count');

  const viewGrid = document.getElementById('view-grid');
  const omrGrid = document.getElementById('omr-grid');
  const gridEmptyMsg = document.getElementById('grid-empty-msg');

  const viewFocus = document.getElementById('view-focus');
  const focusQTitle = document.getElementById('focus-q-title');
  const focusQStatus = document.getElementById('focus-q-status');
  const focusFlagBtn = document.getElementById('focus-flag-btn');
  const focusFlagIcon = document.getElementById('focus-flag-icon');
  const focusFlagLabel = document.getElementById('focus-flag-label');
  const focusOptions = document.getElementById('focus-options');
  const focusPrevBtn = document.getElementById('focus-prev-btn');
  const focusNextBtn = document.getElementById('focus-next-btn');
  const focusKbdLegend = document.getElementById('focus-kbd-legend');
  const focusMinimap = document.getElementById('focus-minimap');

  const viewResults = document.getElementById('view-results');
  const resultsTitle = document.getElementById('results-title');
  const resultsBookletMeta = document.getElementById('results-booklet-meta');
  const retryBtn = document.getElementById('retry-btn');
  const resultsFraction = document.getElementById('results-fraction');
  const resultsPercent = document.getElementById('results-percent');
  const resCorrect = document.getElementById('res-correct');
  const resWrong = document.getElementById('res-wrong');
  const resOmitted = document.getElementById('res-omitted');
  const resTime = document.getElementById('res-time');
  const breakdownBlock = document.getElementById('breakdown-block');
  const breakdownHeading = document.getElementById('breakdown-heading');
  const breakdownColLabel = document.getElementById('breakdown-col-label');
  const breakdownTbody = document.getElementById('breakdown-tbody');
  const detailThead = document.getElementById('detail-thead');
  const detailTbody = document.getElementById('detail-tbody');
  const detailEmptyMsg = document.getElementById('detail-empty-msg');

  const confirmClearDialog = document.getElementById('confirm-clear-dialog');
  const dialogClearBody = document.getElementById('dialog-clear-body');
  const dialogCancelBtn = document.getElementById('dialog-cancel-btn');
  const dialogConfirmBtn = document.getElementById('dialog-confirm-btn');

  // Estado de la aplicación
  const mapaBooklets = new Map(booklets.map((b) => [b.id, b]));
  const gruposSelect = agruparYOrdenarCuadernillos(booklets);

  let currentBooklet = null;
  let respuestas = {};
  let marcadas = {};
  let segundos = 0;
  let timerInterval = null;
  let timerRunning = false;
  let activeView = 'grid';
  let activeGridFilter = 'all';
  let activeResultsFilter = 'all';
  let focusIndex = 0;
  let lastGradingResult = null;

  function actualizarIndicadorGuardado(exito) {
    if (exito) {
      saveStatusEl.dataset.state = 'saved';
      saveStatusText.textContent = 'Guardado';
    } else {
      saveStatusEl.dataset.state = 'error';
      saveStatusText.textContent = 'Sin guardado local';
    }
  }

  function persistirEstado() {
    if (!currentBooklet) return;
    const ok = guardarEstado(storage, currentBooklet.id, {
      respuestas,
      marcadas,
      segundos,
      actualizado: Date.now(),
    });
    actualizarIndicadorGuardado(ok);
  }

  function comportamientoDesplazamiento() {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  function poblarSelector() {
    bookletSelect.innerHTML = '';
    for (const grupo of gruposSelect) {
      const optgroup = document.createElement('optgroup');
      optgroup.label = grupo.area;
      for (const b of grupo.booklets) {
        const option = document.createElement('option');
        option.value = b.id;
        option.textContent = b.area && b.edition ? `${b.area} · ${b.edition}` : b.title || b.id;
        optgroup.appendChild(option);
      }
      bookletSelect.appendChild(optgroup);
    }
    bookletSelect.disabled = false;
  }

  function detenerCronometro() {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerRunning = false;
    renderizarEstadoCronometro();
  }

  function renderizarEstadoCronometro() {
    timerDisplay.textContent = formatearTiempo(segundos);
    timerToggleIcon.replaceChildren(crearIcono(timerRunning ? 'pause' : 'play'));
    const label = timerRunning ? 'Pausar cronómetro' : 'Iniciar cronómetro';
    timerToggleBtn.setAttribute('aria-label', label);
    timerToggleBtn.title = label;
  }

  function alternarCronometro() {
    if (timerRunning) {
      detenerCronometro();
      persistirEstado();
      return;
    }

    timerRunning = true;
    renderizarEstadoCronometro();
    timerInterval = setInterval(() => {
      segundos += 1;
      timerDisplay.textContent = formatearTiempo(segundos);
      if (segundos % 10 === 0) {
        persistirEstado();
      }
    }, 1000);
  }

  function reiniciarCronometro() {
    detenerCronometro();
    segundos = 0;
    renderizarEstadoCronometro();
    persistirEstado();
  }

  function contarEstado() {
    const preguntas = currentBooklet.questions;
    let respondidas = 0;
    let dudosas = 0;
    for (const q of preguntas) {
      const clave = String(q.n);
      if (respuestas[clave]) respondidas += 1;
      if (marcadas[clave]) dudosas += 1;
    }
    return { respondidas, dudosas, total: preguntas.length };
  }

  function actualizarProgreso() {
    const { respondidas, dudosas, total } = contarEstado();
    answeredCountEl.textContent = String(respondidas);
    totalCountEl.textContent = String(total);
    flaggedCountEl.textContent = String(dudosas);
    mobileAnsCount.textContent = String(respondidas);
    mobileTotalCount.textContent = String(total);

    const porcentaje = total > 0 ? Math.round((respondidas / total) * 100) : 0;
    progressFill.style.width = `${porcentaje}%`;
    progressBar.setAttribute('aria-valuenow', String(porcentaje));
    introLine.classList.toggle('hidden', respondidas > 0);

    const nadaParaLimpiar = respondidas === 0 && dudosas === 0;
    clearBtn.disabled = nadaParaLimpiar;
    mobileClearBtn.disabled = nadaParaLimpiar;
  }

  function alternarRespuesta(n, letra) {
    if (!currentBooklet || !esRespuestaValida(currentBooklet, n, letra)) return;
    const clave = String(n);
    if (respuestas[clave] === letra) {
      delete respuestas[clave];
    } else {
      respuestas[clave] = letra;
    }
    persistirEstado();
    actualizarProgreso();
    renderizarHoja();
    renderizarEnfoque();
    if (!viewResults.classList.contains('hidden')) {
      actualizarResultados();
    }
  }

  function alternarDudosa(n) {
    const clave = String(n);
    if (marcadas[clave]) {
      delete marcadas[clave];
    } else {
      marcadas[clave] = true;
    }
    persistirEstado();
    actualizarProgreso();
    renderizarHoja();
    renderizarEnfoque();
  }

  function renderizarHoja() {
    omrGrid.innerHTML = '';
    gridEmptyMsg.classList.add('hidden');
    gridEmptyMsg.replaceChildren();

    const preguntas = currentBooklet.questions;
    if (preguntas.length === 0) {
      gridEmptyMsg.textContent = 'Este cuadernillo es de respuesta abierta y no tiene tabla de claves.';
      gridEmptyMsg.classList.remove('hidden');
      return;
    }

    const maxOpciones = preguntas.reduce(
      (max, q) => Math.max(max, Array.isArray(q.options) ? q.options.length : 0),
      0
    );
    omrGrid.classList.toggle('omr-grid-compact', maxOpciones <= 4);

    let visibles = 0;

    for (const q of preguntas) {
      const clave = String(q.n);
      const seleccionada = respuestas[clave] || null;
      const dudosa = Boolean(marcadas[clave]);

      if (activeGridFilter === 'answered' && !seleccionada) continue;
      if (activeGridFilter === 'pending' && seleccionada) continue;
      if (activeGridFilter === 'flagged' && !dudosa) continue;

      visibles += 1;

      const fila = document.createElement('div');
      fila.className = 'q-row';
      if (seleccionada) fila.classList.add('is-answered');
      if (dudosa) fila.classList.add('is-flagged');

      const numEl = document.createElement('span');
      numEl.className = 'q-num tabular';
      numEl.textContent = String(q.n);

      const grupoOpciones = document.createElement('div');
      grupoOpciones.className = 'q-options';
      grupoOpciones.setAttribute('role', 'radiogroup');
      grupoOpciones.setAttribute('aria-label', `Pregunta ${q.n}`);

      for (const letra of q.options) {
        const marcada = seleccionada === letra;
        const burbuja = document.createElement('button');
        burbuja.type = 'button';
        burbuja.className = 'bubble';
        burbuja.setAttribute('role', 'radio');
        burbuja.setAttribute('aria-checked', marcada ? 'true' : 'false');
        burbuja.setAttribute('aria-label', `Pregunta ${q.n}, opción ${letra}`);
        burbuja.textContent = letra;
        burbuja.addEventListener('click', () => {
          alternarRespuesta(q.n, letra);
        });
        grupoOpciones.appendChild(burbuja);
      }

      const btnDudosa = document.createElement('button');
      btnDudosa.type = 'button';
      btnDudosa.className = 'flag-btn';
      btnDudosa.setAttribute('aria-pressed', dudosa ? 'true' : 'false');
      const etiquetaDudosa = dudosa
        ? `Quitar marca de dudosa en pregunta ${q.n}`
        : `Marcar pregunta ${q.n} como dudosa`;
      btnDudosa.setAttribute('aria-label', etiquetaDudosa);
      btnDudosa.title = dudosa ? 'Quitar dudosa' : 'Marcar como dudosa';
      btnDudosa.appendChild(crearIcono(dudosa ? 'flagFilled' : 'flag'));
      btnDudosa.addEventListener('click', () => {
        alternarDudosa(q.n);
      });

      fila.append(numEl, grupoOpciones, btnDudosa);
      omrGrid.appendChild(fila);
    }

    if (visibles === 0) {
      const mensajes = {
        answered: 'Todavía no has respondido ninguna pregunta en este cuadernillo.',
        pending: 'No quedan preguntas pendientes por responder.',
        flagged: 'No hay preguntas marcadas como dudosas.',
        all: 'Este cuadernillo no tiene preguntas.',
      };
      const texto = document.createElement('p');
      texto.textContent = mensajes[activeGridFilter] || mensajes.all;

      const btnVerTodas = document.createElement('button');
      btnVerTodas.type = 'button';
      btnVerTodas.className = 'btn btn-secondary';
      btnVerTodas.textContent = 'Mostrar todas';
      btnVerTodas.addEventListener('click', () => {
        establecerFiltroGrid('all');
      });

      gridEmptyMsg.append(texto, btnVerTodas);
      gridEmptyMsg.classList.remove('hidden');
    }
  }

  function renderizarEnfoque() {
    const preguntas = currentBooklet.questions;
    if (preguntas.length === 0) {
      focusQTitle.textContent = 'Sin preguntas';
      focusOptions.innerHTML = '';
      focusMinimap.innerHTML = '';
      focusKbdLegend.textContent = '';
      return;
    }

    if (focusIndex < 0) focusIndex = 0;
    if (focusIndex >= preguntas.length) focusIndex = preguntas.length - 1;

    const pregunta = preguntas[focusIndex];
    const clave = String(pregunta.n);
    const seleccionada = respuestas[clave] || null;
    const dudosa = Boolean(marcadas[clave]);

    focusQTitle.textContent = `Pregunta ${pregunta.n} de ${preguntas.length}`;

    focusQStatus.className = 'status-pill';
    if (seleccionada) {
      focusQStatus.classList.add('is-answered');
      focusQStatus.textContent = `Respondida: ${seleccionada}`;
    } else {
      focusQStatus.textContent = 'Pendiente';
    }

    focusFlagBtn.setAttribute('aria-pressed', dudosa ? 'true' : 'false');
    focusFlagIcon.replaceChildren(crearIcono(dudosa ? 'flagFilled' : 'flag'));
    focusFlagLabel.textContent = dudosa ? 'Dudosa marcada' : 'Marcar dudosa';

    focusOptions.innerHTML = '';
    focusOptions.classList.toggle('is-many', pregunta.options.length > 4);
    focusOptions.classList.toggle('is-three', pregunta.options.length === 3);

    for (const letra of pregunta.options) {
      const marcada = seleccionada === letra;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'focus-opt-btn';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', marcada ? 'true' : 'false');
      btn.setAttribute('aria-label', `Opción ${letra}`);

      const burbuja = document.createElement('span');
      burbuja.className = 'focus-bubble';
      burbuja.setAttribute('aria-hidden', 'true');
      burbuja.textContent = letra;

      btn.appendChild(burbuja);
      btn.addEventListener('click', () => {
        alternarRespuesta(pregunta.n, letra);
      });
      focusOptions.appendChild(btn);
    }

    focusPrevBtn.disabled = focusIndex === 0;
    focusNextBtn.disabled = focusIndex === preguntas.length - 1;

    const primeraLetra = pregunta.options[0];
    const ultimaLetra = pregunta.options[pregunta.options.length - 1];
    const maxNum = pregunta.options.length;
    focusKbdLegend.textContent =
      `Atajos: ${primeraLetra}–${ultimaLetra} o 1–${maxNum} marcar · Flechas cambiar · M dudosa`;

    focusMinimap.innerHTML = '';
    preguntas.forEach((item, idx) => {
      const k = String(item.n);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'minimap-btn tabular';
      if (respuestas[k]) btn.classList.add('is-answered');
      if (marcadas[k]) btn.classList.add('is-flagged');
      if (idx === focusIndex) btn.setAttribute('aria-current', 'step');
      btn.setAttribute('aria-label', `Ir a pregunta ${item.n}`);
      btn.textContent = String(item.n);
      btn.addEventListener('click', () => {
        focusIndex = idx;
        renderizarEnfoque();
      });
      focusMinimap.appendChild(btn);
    });
  }

  function establecerVista(vista) {
    activeView = vista;
    const esGrid = vista === 'grid';

    tabGrid.setAttribute('aria-selected', esGrid ? 'true' : 'false');
    tabFocus.setAttribute('aria-selected', esGrid ? 'false' : 'true');

    gridFilterGroup.classList.toggle('hidden', !esGrid);
    viewGrid.classList.toggle('hidden', !esGrid);
    viewFocus.classList.toggle('hidden', esGrid);
  }

  function establecerFiltroGrid(filtro) {
    activeGridFilter = filtro;
    gridFilterGroup.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filter === filtro ? 'true' : 'false');
    });
    renderizarHoja();
  }

  function actualizarResultados() {
    if (!currentBooklet || currentBooklet.questions.length === 0) return;

    const resultado = calificar(currentBooklet, respuestas);
    lastGradingResult = resultado;

    resultsBookletMeta.textContent = `${currentBooklet.title} · ${currentBooklet.edition}`;
    resultsFraction.textContent = `${resultado.correctas} de ${resultado.total}`;
    resultsPercent.textContent = `${resultado.porcentaje} %`;
    resCorrect.textContent = String(resultado.correctas);
    resWrong.textContent = String(resultado.incorrectas);
    resOmitted.textContent = String(resultado.omitidas);
    resTime.textContent = formatearTiempo(segundos);

    // Desglose por afirmación o nivel MCER (solo si el cuadernillo los incluye)
    const porAfirmacion = desglose(resultado.detalle, 'afirmacion');
    const porNivel = desglose(resultado.detalle, 'nivel');

    breakdownTbody.innerHTML = '';
    let filasDesglose = [];
    if (porAfirmacion.length > 0) {
      breakdownHeading.textContent = 'Desglose por afirmación';
      breakdownColLabel.textContent = 'Afirmación';
      filasDesglose = porAfirmacion;
    } else if (porNivel.length > 0) {
      breakdownHeading.textContent = 'Desglose por nivel MCER';
      breakdownColLabel.textContent = 'Nivel MCER';
      filasDesglose = porNivel;
    }

    if (filasDesglose.length > 0) {
      for (const item of filasDesglose) {
        const tr = document.createElement('tr');

        const tdGrupo = document.createElement('td');
        tdGrupo.textContent = item.grupo;

        const tdAciertos = document.createElement('td');
        tdAciertos.className = 'col-num tabular';
        tdAciertos.textContent = `${item.correctas} / ${item.total}`;

        const tdPorcentaje = document.createElement('td');
        tdPorcentaje.className = 'col-num tabular';
        const pct = item.total > 0 ? Math.round((item.correctas / item.total) * 100) : 0;
        tdPorcentaje.textContent = `${pct} %`;

        tr.append(tdGrupo, tdAciertos, tdPorcentaje);
        breakdownTbody.appendChild(tr);
      }
      breakdownBlock.classList.remove('hidden');
    } else {
      breakdownBlock.classList.add('hidden');
    }

    renderizarTablaDetalle();
  }

  function renderizarTablaDetalle() {
    if (!lastGradingResult) return;

    const tieneAfirmacion = lastGradingResult.detalle.some((d) => Boolean(d.afirmacion));
    const tieneNivel = !tieneAfirmacion && lastGradingResult.detalle.some((d) => Boolean(d.nivel));
    const tituloExtra = tieneAfirmacion ? 'Afirmación' : tieneNivel ? 'Nivel MCER' : '';

    detailThead.innerHTML = '';
    const trHead = document.createElement('tr');
    const columnas = ['Pregunta', 'Tu respuesta', 'Clave oficial', 'Estado'];
    if (tituloExtra) columnas.push(tituloExtra);

    for (const col of columnas) {
      const th = document.createElement('th');
      th.textContent = col;
      trHead.appendChild(th);
    }
    detailThead.appendChild(trHead);

    detailTbody.innerHTML = '';
    detailEmptyMsg.classList.add('hidden');
    detailEmptyMsg.textContent = '';

    const filtrados = lastGradingResult.detalle.filter(
      (d) => activeResultsFilter === 'all' || d.estado === activeResultsFilter
    );

    if (filtrados.length === 0) {
      const textosVacio = {
        incorrecta: 'No hay preguntas incorrectas.',
        correcta: 'No hay preguntas correctas.',
        omitida: 'No hay preguntas sin responder.',
        all: 'No hay preguntas para mostrar.',
      };
      detailEmptyMsg.textContent = textosVacio[activeResultsFilter] || textosVacio.all;
      detailEmptyMsg.classList.remove('hidden');
      return;
    }

    for (const item of filtrados) {
      const tr = document.createElement('tr');

      const tdNum = document.createElement('td');
      tdNum.className = 'tabular';
      tdNum.dataset.label = 'Pregunta';
      const strongNum = document.createElement('strong');
      strongNum.textContent = String(item.n);
      tdNum.appendChild(strongNum);

      const tdResp = document.createElement('td');
      tdResp.dataset.label = 'Tu respuesta';
      const markResp = document.createElement('span');
      markResp.className =
        item.estado === 'correcta'
          ? 'answer-mark answer-mark-ok'
          : item.estado === 'incorrecta'
            ? 'answer-mark answer-mark-error'
            : 'answer-mark answer-mark-omitted';
      markResp.textContent = item.respuesta ?? '—';
      tdResp.appendChild(markResp);

      const tdClave = document.createElement('td');
      tdClave.dataset.label = 'Clave oficial';
      const markClave = document.createElement('span');
      markClave.className = 'answer-mark answer-mark-ok';
      markClave.textContent = item.clave;
      tdClave.appendChild(markClave);

      const tdEstado = document.createElement('td');
      tdEstado.dataset.label = 'Estado';
      const pill = document.createElement('span');
      if (item.estado === 'correcta') {
        pill.className = 'status-pill is-ok';
        pill.append(crearIcono('check'), document.createTextNode('Correcta'));
      } else if (item.estado === 'incorrecta') {
        pill.className = 'status-pill is-error';
        pill.append(crearIcono('x'), document.createTextNode('Incorrecta'));
      } else {
        pill.className = 'status-pill';
        pill.append(crearIcono('minus'), document.createTextNode('Sin responder'));
      }
      tdEstado.appendChild(pill);

      tr.append(tdNum, tdResp, tdClave, tdEstado);

      if (tituloExtra) {
        const tdExtra = document.createElement('td');
        tdExtra.className = 'claim-cell';
        tdExtra.dataset.label = tituloExtra;
        tdExtra.textContent = (tieneAfirmacion ? item.afirmacion : item.nivel) || '—';
        tr.appendChild(tdExtra);
      }

      detailTbody.appendChild(tr);
    }
  }

  function calificarYMostrar() {
    if (!currentBooklet || currentBooklet.questions.length === 0) return;
    if (timerRunning) {
      detenerCronometro();
      persistirEstado();
    }
    actualizarResultados();
    viewResults.classList.remove('hidden');
    viewResults.scrollIntoView({ behavior: comportamientoDesplazamiento(), block: 'start' });
    resultsTitle.focus({ preventScroll: true });
  }

  function abrirConfirmacionLimpiar() {
    const { respondidas, dudosas } = contarEstado();
    if (respondidas === 0 && dudosas === 0) return;

    dialogClearBody.textContent =
      `Se borrarán ${respondidas} respuestas y ${dudosas} marcas de duda en «${currentBooklet.title}».`;
    if (typeof confirmClearDialog.showModal === 'function') {
      confirmClearDialog.showModal();
    }
  }

  function limpiarCuadernillo() {
    respuestas = {};
    marcadas = {};
    lastGradingResult = null;
    persistirEstado();
    actualizarProgreso();
    renderizarHoja();
    renderizarEnfoque();
    viewResults.classList.add('hidden');
  }

  function cargarCuadernillo(id) {
    const seleccionado = mapaBooklets.get(id);
    if (!seleccionado) return;

    detenerCronometro();
    currentBooklet = seleccionado;
    const ultimoGuardadoOk = guardarUltimo(storage, seleccionado.id);

    const guardado = cargarEstado(storage, seleccionado.id);
    respuestas = {};
    for (const [n, letra] of Object.entries(guardado.respuestas)) {
      if (esRespuestaValida(seleccionado, n, letra)) {
        respuestas[n] = letra;
      }
    }

    const preguntasValidas = new Set(seleccionado.questions.map((q) => String(q.n)));
    marcadas = {};
    for (const [n, activa] of Object.entries(guardado.marcadas)) {
      if (activa === true && preguntasValidas.has(n)) {
        marcadas[n] = true;
      }
    }

    segundos = guardado.segundos;
    focusIndex = 0;
    lastGradingResult = null;

    bookletSelect.value = seleccionado.id;
    activeBookletTitle.textContent = seleccionado.title;
    activeBookletEdition.textContent = seleccionado.edition;
    officialPdfLink.href = seleccionado.url;

    const dominio = extraerDominio(seleccionado.url);
    officialPdfDomain.textContent = dominio ? `(${dominio})` : '';

    const sinPreguntas = seleccionado.questions.length === 0;
    gradeBtn.disabled = sinPreguntas;
    mobileGradeBtn.disabled = sinPreguntas;

    activeGridFilter = 'all';
    gridFilterGroup.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filter === 'all' ? 'true' : 'false');
    });
    activeResultsFilter = 'all';
    document.querySelectorAll('.res-filter-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.resFilter === 'all' ? 'true' : 'false');
    });

    renderizarEstadoCronometro();
    actualizarProgreso();
    renderizarHoja();
    renderizarEnfoque();
    viewResults.classList.add('hidden');
    actualizarIndicadorGuardado(Boolean(storage) && ultimoGuardadoOk);
  }

  // Eventos de cabecera y barra de herramientas
  bookletSelect.addEventListener('change', (e) => {
    cargarCuadernillo(e.target.value);
  });

  timerToggleBtn.addEventListener('click', alternarCronometro);
  timerResetBtn.addEventListener('click', reiniciarCronometro);

  tabGrid.addEventListener('click', () => establecerVista('grid'));
  tabFocus.addEventListener('click', () => establecerVista('focus'));

  gridFilterGroup.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      establecerFiltroGrid(btn.dataset.filter);
    });
  });

  clearBtn.addEventListener('click', abrirConfirmacionLimpiar);
  mobileClearBtn.addEventListener('click', abrirConfirmacionLimpiar);

  gradeBtn.addEventListener('click', calificarYMostrar);
  mobileGradeBtn.addEventListener('click', calificarYMostrar);

  retryBtn.addEventListener('click', () => {
    viewResults.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: comportamientoDesplazamiento() });
  });

  document.querySelectorAll('.res-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeResultsFilter = btn.dataset.resFilter;
      document.querySelectorAll('.res-filter-btn').forEach((item) => {
        item.setAttribute('aria-pressed', item === btn ? 'true' : 'false');
      });
      renderizarTablaDetalle();
    });
  });

  // Eventos de vista pregunta a pregunta
  focusPrevBtn.addEventListener('click', () => {
    if (focusIndex > 0) {
      focusIndex -= 1;
      renderizarEnfoque();
    }
  });

  focusNextBtn.addEventListener('click', () => {
    if (currentBooklet && focusIndex < currentBooklet.questions.length - 1) {
      focusIndex += 1;
      renderizarEnfoque();
    }
  });

  focusFlagBtn.addEventListener('click', () => {
    const pregunta = currentBooklet?.questions[focusIndex];
    if (pregunta) {
      alternarDudosa(pregunta.n);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (activeView !== 'focus' || viewFocus.classList.contains('hidden')) return;
    if (confirmClearDialog.open) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const tag = e.target?.tagName;
    if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;

    const pregunta = currentBooklet?.questions[focusIndex];
    if (!pregunta) return;

    if (e.key === 'ArrowLeft') {
      if (focusIndex > 0) {
        e.preventDefault();
        focusIndex -= 1;
        renderizarEnfoque();
      }
      return;
    }

    if (e.key === 'ArrowRight') {
      if (focusIndex < currentBooklet.questions.length - 1) {
        e.preventDefault();
        focusIndex += 1;
        renderizarEnfoque();
      }
      return;
    }

    const mayus = e.key.toUpperCase();
    if (mayus === 'M') {
      e.preventDefault();
      alternarDudosa(pregunta.n);
      return;
    }

    if (/^[A-H]$/.test(mayus) && pregunta.options.includes(mayus)) {
      e.preventDefault();
      alternarRespuesta(pregunta.n, mayus);
      return;
    }

    if (/^[1-8]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < pregunta.options.length) {
        e.preventDefault();
        alternarRespuesta(pregunta.n, pregunta.options[idx]);
      }
    }
  });

  // Eventos del diálogo nativo
  dialogCancelBtn.addEventListener('click', () => {
    confirmClearDialog.close();
  });

  dialogConfirmBtn.addEventListener('click', () => {
    confirmClearDialog.close();
    limpiarCuadernillo();
  });

  confirmClearDialog.addEventListener('click', (e) => {
    if (e.target === confirmClearDialog) {
      confirmClearDialog.close();
    }
  });

  // Guardar tiempo en segundo plano si el usuario oculta o cierra la pestaña
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && timerRunning) {
      persistirEstado();
    }
  });

  window.addEventListener('pagehide', () => {
    if (timerRunning) {
      persistirEstado();
    }
  });

  // Inicialización
  poblarSelector();

  const ultimoId = cargarUltimo(storage);
  const primeroOrdenado = gruposSelect[0]?.booklets[0]?.id || booklets[0].id;
  const inicialId = ultimoId && mapaBooklets.has(ultimoId) ? ultimoId : primeroOrdenado;

  workspaceContent.classList.remove('hidden');
  mobileBar.classList.remove('hidden');
  establecerVista('grid');
  cargarCuadernillo(inicialId);
});
