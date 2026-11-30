(function(){
  var menu=document.getElementById("menu"),burger=document.getElementById("burger");
 
  // Menú hamburguesa (móvil)
  burger.addEventListener("click",function(){
    var abierto=menu.classList.toggle("abierto");
    burger.setAttribute("aria-expanded",abierto);
  });
 
  // Aparición suave al hacer scroll + contadores
  function contar(el){
    el.querySelectorAll("[data-n]").forEach(function(n){
      if(n.dataset.hecho)return;n.dataset.hecho=1;
      var fin=+n.dataset.n,t0=null;
      (function paso(t){t0=t0||t;var p=Math.min((t-t0)/1200,1);n.textContent=Math.round(fin*p);if(p<1)requestAnimationFrame(paso);})(performance.now());
    });
  }
  var els=document.querySelectorAll(".rev");
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(x){
      if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target);contar(x.target);}
    })},{threshold:.15});
    els.forEach(function(e){io.observe(e)});
  }else{els.forEach(function(e){e.classList.add("in");contar(e)});}
 
  // Filtro del catálogo (productos.html)
  document.querySelectorAll(".filtro").forEach(function(b){
    b.addEventListener("click",function(){
      document.querySelectorAll(".filtro").forEach(function(x){x.classList.remove("on")});b.classList.add("on");
      document.querySelectorAll(".prod").forEach(function(p){
        p.classList.toggle("oculto",b.dataset.f!=="todos"&&p.dataset.c!==b.dataset.f);
      });
    });
  });
 
  // Rastreo de ejemplo (index.html)
  var fr=document.getElementById("formRastreo");
  if(fr)fr.addEventListener("submit",function(e){
    e.preventDefault();
    var g=document.getElementById("guia").value.trim(),r=document.getElementById("resRastreo");
    if(!g){r.textContent="Escribe un número de guía para consultar.";return;}
    var estados=["En ruta hacia el destino","En bodega de origen","Entregado al cliente","En reparto final"];
    var s=0;for(var i=0;i<g.length;i++)s+=g.charCodeAt(i);
    r.textContent="Guía "+g.toUpperCase()+": "+estados[s%estados.length]+". (Demostración)";
  });
 
  // Formulario de contacto (contacto.html)
  var f=document.getElementById("formContacto");
  if(f)f.addEventListener("submit",function(e){
    e.preventDefault();
    var ok=true,n=f.nombre.value.trim(),m=f.email.value.trim(),t=f.mensaje.value.trim();
    function err(id,msg){document.getElementById("e-"+id).textContent=msg;if(msg)ok=false;}
    err("nombre",n.length<2?"Escribe tu nombre.":"");
    err("email",/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)?"":"Escribe un correo válido, por ejemplo nombre@empresa.com.");
    err("mensaje",t.length<10?"Cuéntanos un poco más (mínimo 10 caracteres).":"");
    if(!ok)return;
    // Para envío real: conecta aquí un servicio como Formspree o tu propio backend.
    f.reset();document.getElementById("exito").style.display="block";
  });
 
  document.getElementById("anio").textContent=new Date().getFullYear();
})();