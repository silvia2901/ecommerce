document.addEventListener('DOMContentLoaded', function() {
    const botonMenu = document.querySelector('.menu-toggle');
    const menuPrincipal = document.querySelector('#menu-principal');

    botonMenu.addEventListener('click', function() {
      
        menuPrincipal.classList.toggle('abierto');
        
      
        const estaAbierto = menuPrincipal.classList.contains('abierto');
        this.setAttribute('aria-expanded', estaAbierto);
    });
});