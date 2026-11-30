// Lógica global compartida
document.addEventListener("DOMContentLoaded", function() {
    console.log("Sitio de Maquillaje Glow cargado correctamente.");
    
    // Validación básica del formulario de contacto
    const form = document.querySelector("form");
    if(form) {
        form.addEventListener("submit", function(e) {
            e.preventDefault();
            alert("¡Gracias por tu mensaje! Nos pondremos en contacto contigo muy pronto.");
            form.reset();
        });
    }
});
