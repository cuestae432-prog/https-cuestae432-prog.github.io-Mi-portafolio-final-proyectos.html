// 1. Cambio de Tema Oscuro / Claro //
const btnTheme = document.getElementById('btn-theme');

// Cargar tema guardado al abrir la página
if (localStorage.getItem('theme') === 'light') {
  document.body.classList.add('light-mode');
  if (btnTheme) btnTheme.textContent = 'temas';
}

if (btnTheme) {
  btnTheme.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    
    const isLight = document.body.classList.contains('light-mode');
    btnTheme.textContent = isLight ? 'oscuro' : 'claro';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  });
}

// 2. Descarga de CV
const btnCv = document.getElementById('btn-cv');
if (btnCv) {
  btnCv.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Enlaza aquí la ruta de tu CV en PDF.');
  });
}

// 3. Envío del formulario de contacto
const contactForm = document.getElementById('contact-form');
const statusMsg = document.getElementById('form-status');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value;
    
    statusMsg.textContent = `¡Gracias ${nombre}! Tu mensaje ha sido enviado.`;
    contactForm.reset();

    setTimeout(() => {
      statusMsg.textContent = '';
    }, 4000);
  });
};