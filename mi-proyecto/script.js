document.addEventListener('DOMContentLoaded', function() {
    
    // 1. Obtener los elementos del precio y la moneda
    const montoEl = document.getElementById('precio-monto');
    const monedaEl = document.getElementById('precio-moneda');

    // 2. Obtener el botón de "Hire"
    const hireButton = document.getElementById('hire-button');

    // 3. Asegurarse de que todos los elementos existan
    if (montoEl && monedaEl && hireButton) {
        
        // 4. Leer el texto del monto y la moneda
        const monto = montoEl.textContent;   // "500"
        const moneda = monedaEl.textContent; // "MX"

        // 5. Construir la URL de destino con los parámetros
        const targetUrl = `pay.html?monto=${monto}&moneda=${moneda}`;

        // 6. Actualizar el enlace (href) del botón
        hireButton.href = targetUrl;
    } else {
        console.error('Error: No se encontraron los elementos de precio o el botón de pago.');
    }
});