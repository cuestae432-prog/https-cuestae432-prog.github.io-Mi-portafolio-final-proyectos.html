/* ==========================================================================
   RUTA CLARA · app.js
   Archivo ÚNICO para index · nosotros · productos · clientes · contacto.
   Cada módulo comprueba que sus nodos existan antes de ejecutarse, así que
   se puede cargar tal cual en las cinco páginas sin errores.

   01 tema claro/oscuro        06 filtro de servicios (productos)
   02 navegación y scroll      07 cotizador de envío (productos)
   03 scroll reveal            08 slider de testimonios (clientes)
   04 contadores animados      09 formulario de contacto (contacto)
   05 año dinámico             10 utilidades
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 10 · UTILIDADES (primero, se usan en todos lados) ---------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const raiz = document.documentElement;

  /* ---------- 01 · TEMA CLARO / OSCURO ---------------------------------- */
  const btnModo = $('#btn-modo');

  function pintarTema(tema) {
    raiz.dataset.tema = tema;
    if (btnModo) {
      btnModo.setAttribute('aria-pressed', String(tema === 'oscuro'));
      btnModo.setAttribute('aria-label',
        tema === 'oscuro' ? 'Activar tema claro' : 'Activar tema oscuro');
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', tema === 'oscuro' ? '#0a1411' : '#10231c');
  }

  pintarTema(raiz.dataset.tema === 'oscuro' ? 'oscuro' : 'claro');

  if (btnModo) {
    btnModo.addEventListener('click', () => {
      const nuevo = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
      pintarTema(nuevo);
      try { localStorage.setItem('rc-tema', nuevo); } catch (e) { /* modo privado */ }
    });
  }

  /* ---------- 02 · NAVEGACIÓN MÓVIL + SCROLL ---------------------------- */
  const nav      = $('#nav');
  const burger   = $('#hamburguesa');
  const velo     = $('#velo');
  const cabecera = $('#cabecera');
  const arriba   = $('#arriba');

  function abrirNav() {
    nav?.classList.add('abierto');
    burger?.classList.add('abierta');
    burger?.setAttribute('aria-expanded', 'true');
    burger?.setAttribute('aria-label', 'Cerrar menú');
    velo?.classList.add('activo');
    document.body.classList.add('bloqueado');
  }

  function cerrarNav() {
    nav?.classList.remove('abierto');
    burger?.classList.remove('abierta');
    burger?.setAttribute('aria-expanded', 'false');
    burger?.setAttribute('aria-label', 'Abrir menú');
    velo?.classList.remove('activo');
    document.body.classList.remove('bloqueado');
  }

  if (burger) {
    burger.addEventListener('click', () => {
      nav?.classList.contains('abierto') ? cerrarNav() : abrirNav();
    });
  }
  velo?.addEventListener('click', cerrarNav);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarNav(); });
  $$('#nav a').forEach((a) => a.addEventListener('click', cerrarNav));
  window.addEventListener('resize', () => { if (window.innerWidth >= 900) cerrarNav(); });

  // marcar como activo el enlace de la página actual
  const actual = location.pathname.split('/').pop() || 'index.html';
  $$('#nav a').forEach((a) => {
    if (a.getAttribute('href') === actual) {
      a.classList.add('activo');
      a.setAttribute('aria-current', 'page');
    }
  });

  function alDesplazar() {
    const y = window.scrollY;
    cabecera?.classList.toggle('con-sombra', y > 8);
    arriba?.classList.toggle('visible', y > 540);
  }
  window.addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();

  arriba?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 03 · SCROLL REVEAL ---------------------------------------- */
  const paraRevelar = $$('[data-reveal]');

  paraRevelar.forEach((el) => {
    const grupo = Array.from(el.parentElement?.children || [])
      .filter((h) => h.hasAttribute('data-reveal'));
    el.style.setProperty('--i', Math.min(grupo.indexOf(el), 6));
  });

  if ('IntersectionObserver' in window && paraRevelar.length) {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visto');
          obs.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    paraRevelar.forEach((el) => obs.observe(el));
  } else {
    paraRevelar.forEach((el) => el.classList.add('visto'));
  }

  /* ---------- 04 · CONTADORES ANIMADOS ---------------------------------- */
  const contadores = $$('[data-count]');

  function contar(el) {
    const meta      = parseFloat(el.dataset.count);
    const decimales = (el.dataset.count.split('.')[1] || '').length;
    const sufijo    = el.dataset.suffix || '';
    const dur       = 1400;
    const inicio    = performance.now();

    function paso(ahora) {
      const p = Math.min((ahora - inicio) / dur, 1);
      const suave = 1 - Math.pow(1 - p, 3);
      el.textContent = (meta * suave).toLocaleString('es-CO', {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales
      }) + sufijo;
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  if ('IntersectionObserver' in window && contadores.length) {
    const obsC = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          contar(entrada.target);
          obsC.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.5 });
    contadores.forEach((el) => obsC.observe(el));
  } else {
    contadores.forEach((el) => {
      el.textContent = el.dataset.count + (el.dataset.suffix || '');
    });
  }

  /* ---------- 05 · FILTRO DE SERVICIOS (productos.html) ----------------- */
  const barraFiltros = $('[data-filtros]');

  if (barraFiltros) {
    const chips  = $$('[data-filtro]', barraFiltros);
    const items  = $$('[data-categoria]');
    const cuenta = $('#cuenta-filtro');

    function filtrar(valor) {
      let visibles = 0;

      items.forEach((item) => {
        const coincide = valor === 'todos' || item.dataset.categoria === valor;
        item.classList.remove('entra');
        item.classList.toggle('oculto', !coincide);

        if (coincide) {
          visibles += 1;
          void item.offsetWidth;   // reinicia la animación de entrada
          item.classList.add('entra');
        }
      });

      if (cuenta) {
        cuenta.textContent = visibles + (visibles === 1 ? ' servicio' : ' servicios');
      }
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => {
          c.classList.remove('activo');
          c.setAttribute('aria-pressed', 'false');
        });
        chip.classList.add('activo');
        chip.setAttribute('aria-pressed', 'true');
        filtrar(chip.dataset.filtro);
      });
    });
  }

  /* ---------- 06 · COTIZADOR DE ENVÍO (productos.html) ------------------ */
  const formCotiza = $('#form-cotiza');

  if (formCotiza) {
    // distancias aproximadas por carretera entre ciudades (km)
    const DISTANCIAS = {
      'bogota|bucaramanga': 400,     'bogota|barranquilla': 1000,
      'bogota|cartagena': 1050,      'bogota|medellin': 440,
      'bogota|cali': 460,            'bucaramanga|barranquilla': 500,
      'bucaramanga|cartagena': 560,  'bucaramanga|medellin': 480,
      'bucaramanga|cali': 700,       'barranquilla|cartagena': 120,
      'barranquilla|medellin': 700,  'barranquilla|cali': 1000,
      'cartagena|medellin': 760,     'cartagena|cali': 1030,
      'medellin|cali': 420
    };

    const SERVICIOS = {
      estandar:    { nombre: 'Carga estándar',       factor: 1.00, kmDia: 450 },
      express:     { nombre: 'Distribución express', factor: 1.40, kmDia: 700 },
      pesada:      { nombre: 'Carga pesada',         factor: 1.15, kmDia: 380 },
      refrigerada: { nombre: 'Cadena de frío',       factor: 1.55, kmDia: 430 }
    };

    const pesos = new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    });

    const salida = {
      precio: $('#calc-precio'),
      tiempo: $('#calc-tiempo'),
      ruta:   $('#calc-ruta'),
      serv:   $('#calc-servicio')
    };

    const distancia = (a, b) =>
      a === b ? 30 : (DISTANCIAS[[a, b].sort().join('|')] || 500);

    formCotiza.addEventListener('submit', (evento) => {
      evento.preventDefault();

      const origen  = $('#origen').value;
      const destino = $('#destino').value;
      const kilos   = Math.max(1, parseFloat($('#peso').value) || 0);
      const clave   = $('#servicio-calc').value;
      const serv    = SERVICIOS[clave] || SERVICIOS.estandar;

      const km     = distancia(origen, destino);
      const bruto  = (145000 + km * 2900 + kilos * 380) * serv.factor;
      const precio = Math.max(190000, Math.round(bruto / 1000) * 1000);
      const dias   = origen === destino
        ? 1
        : Math.max(1, Math.ceil(km / serv.kmDia) + (clave === 'express' ? 0 : 1));

      if (salida.precio) {
        salida.precio.textContent = pesos.format(precio);
        salida.precio.classList.remove('sube');
        void salida.precio.offsetWidth;
        salida.precio.classList.add('sube');
      }
      if (salida.tiempo) {
        salida.tiempo.textContent = dias === 1
          ? (clave === 'express' ? 'Mismo día' : '1 día hábil')
          : dias + ' días hábiles';
      }
      if (salida.ruta) {
        salida.ruta.textContent =
          $('#origen').selectedOptions[0].textContent + ' → ' +
          $('#destino').selectedOptions[0].textContent + ' · ' + km + ' km';
      }
      if (salida.serv) salida.serv.textContent = serv.nombre;
    });
  }

  /* ---------- 07 · SLIDER DE TESTIMONIOS (clientes.html) ---------------- */
  const slider = $('[data-slider]');

  if (slider) {
    const track      = $('.slider__track', slider);
    const diapositivas = $$('.slide', track);
    const cajaPuntos = $('[data-puntos]', slider);
    const total      = diapositivas.length;
    let indice = 0;
    let reloj  = null;

    diapositivas.forEach((d, i) => {
      d.setAttribute('role', 'group');
      d.setAttribute('aria-label', (i + 1) + ' de ' + total);
    });

    if (cajaPuntos) {
      diapositivas.forEach((_, i) => {
        const p = document.createElement('button');
        p.type = 'button';
        p.className = 'punto';
        p.setAttribute('aria-label', 'Ir al testimonio ' + (i + 1));
        p.addEventListener('click', () => { ir(i); reiniciar(); });
        cajaPuntos.appendChild(p);
      });
    }

    const puntos = cajaPuntos ? $$('.punto', cajaPuntos) : [];

    function ir(i) {
      indice = (i + total) % total;
      track.style.transform = 'translateX(-' + (indice * 100) + '%)';
      puntos.forEach((p, k) => p.classList.toggle('activo', k === indice));
      diapositivas.forEach((d, k) => d.setAttribute('aria-hidden', String(k !== indice)));
    }

    const siguiente = () => ir(indice + 1);
    const anterior  = () => ir(indice - 1);
    const arrancar  = () => { reloj = setInterval(siguiente, 6500); };
    const parar     = () => { clearInterval(reloj); };
    const reiniciar = () => { parar(); arrancar(); };

    $('[data-sig]', slider)?.addEventListener('click', () => { siguiente(); reiniciar(); });
    $('[data-ant]', slider)?.addEventListener('click', () => { anterior(); reiniciar(); });

    slider.addEventListener('mouseenter', parar);
    slider.addEventListener('mouseleave', arrancar);
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { siguiente(); reiniciar(); }
      if (e.key === 'ArrowLeft')  { anterior(); reiniciar(); }
    });
    document.addEventListener('visibilitychange', () => {
      document.hidden ? parar() : arrancar();
    });

    ir(0);
    arrancar();
  }

  /* ---------- 08 · FORMULARIO DE CONTACTO (contacto.html) --------------- */
  const formContacto = $('#form-contacto');

  if (formContacto) {
    const panelOk  = $('#form-ok');
    const nombreOk = $('#ok-nombre');
    const correo   = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

    const reglas = {
      nombre:     (v) => v.trim().length >= 3 || 'Escribe tu nombre completo.',
      email:      (v) => correo.test(v.trim()) || 'Ingresa un correo válido (ej: nombre@empresa.com).',
      telefono:   (v) => v.trim() === '' || /^[0-9+\s()-]{7,}$/.test(v.trim()) || 'Ingresa un teléfono válido.',
      servicio:   (v) => v !== '' || 'Selecciona el servicio que necesitas.',
      mensaje:    (v) => v.trim().length >= 15 || 'Cuéntanos un poco más (mínimo 15 caracteres).',
      privacidad: (v, el) => el.checked || 'Debes aceptar la política de tratamiento de datos.'
    };

    function validarCampo(input) {
      const regla = reglas[input.name];
      if (!regla) return true;

      const campo     = input.closest('.campo');
      const cajaError = campo?.querySelector('.err');
      const resultado = regla(input.value, input);
      const valido    = resultado === true;

      campo?.classList.toggle('mal', !valido);
      if (cajaError) cajaError.textContent = valido ? '' : resultado;
      input.setAttribute('aria-invalid', String(!valido));

      return valido;
    }

    const campos = $$('input, select, textarea', formContacto)
      .filter((el) => reglas[el.name]);

    campos.forEach((input) => {
      input.addEventListener('blur', () => validarCampo(input));
      input.addEventListener('input', () => {
        if (input.closest('.campo')?.classList.contains('mal')) validarCampo(input);
      });
    });

    formContacto.addEventListener('submit', (evento) => {
      evento.preventDefault();

      let primeroMalo = null;
      campos.forEach((input) => {
        const bien = validarCampo(input);
        if (!bien && !primeroMalo) primeroMalo = input;
      });

      if (primeroMalo) {
        primeroMalo.focus({ preventScroll: true });
        primeroMalo.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      /* --- Envío simulado ------------------------------------------------
         Para conectarlo de verdad, reemplaza este bloque por:
         fetch('https://formspree.io/f/TU_ID', {
           method: 'POST',
           headers: { Accept: 'application/json' },
           body: new FormData(formContacto)
         });
      ------------------------------------------------------------------- */
      const nombre = $('#nombre').value.trim().split(' ')[0];
      formContacto.hidden = true;
      if (nombreOk) nombreOk.textContent = nombre;
      if (panelOk) {
        panelOk.hidden = false;
        panelOk.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    $('#otro-mensaje')?.addEventListener('click', () => {
      formContacto.reset();
      $$('.campo', formContacto).forEach((c) => c.classList.remove('mal'));
      if (panelOk) panelOk.hidden = true;
      formContacto.hidden = false;
      $('#nombre')?.focus();
    });
  }

  /* ---------- 09 · AÑO DINÁMICO EN EL PIE ------------------------------- */
  $$('[data-anio]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

})();