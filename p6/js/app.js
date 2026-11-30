// Logica global compartida hecha a mano
document.addEventListener("DOMContentLoaded", function() {
    console.log("Sitio de Maquillaje de Elis Cuesta cargado correctamente.");
    
    // Logica para cambiar de tema (Claro / Oscuro)
    const themeBtn = document.getElementById("theme-toggle");
    const currentTheme = localStorage.getItem("theme") || "light";
    
    if (currentTheme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        if(themeBtn) themeBtn.textContent = "Tema Claro";
    }
    
    if(themeBtn) {
        themeBtn.addEventListener("click", function() {
            let theme = document.documentElement.getAttribute("data-theme");
            if (theme === "dark") {
                document.documentElement.setAttribute("data-theme", "light");
                localStorage.setItem("theme", "light");
                themeBtn.textContent = "Tema Oscuro";
            } else {
                document.documentElement.setAttribute("data-theme", "dark");
                localStorage.setItem("theme", "dark");
                themeBtn.textContent = "Tema Claro";
            }
        });
    }

    // Validacion basica del formulario de contacto
    const form = document.querySelector("form");
    if(form) {
        form.addEventListener("submit", function(e) {
            e.preventDefault();
            alert("Gracias por tu mensaje. Nos pondremos en contacto contigo muy pronto.");
            form.reset();
        });
    }
});
