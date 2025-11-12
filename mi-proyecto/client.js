// Estas variables guardarán los datos entre el Paso 1 y el Paso 2
let storedGrant;
let storedQuote;

// Referencias a los elementos del DOM
const form = document.getElementById('payment-form');
const submitButton = document.getElementById('submit-button');
const completeButton = document.getElementById('complete-button');
const logOutput = document.getElementById('log-output');

const sendingWalletInput = document.getElementById('sending-wallet');
// Esta línea SÍ es correcta, apunta al <span>
const amountDisplay = document.getElementById('amount'); 

// Este script se ejecuta en cuanto se carga la página
window.onload = function() {
    // 1. Creamos un objeto para leer los parámetros de la URL
    const params = new URLSearchParams(window.location.search);
    
    // 2. Obtenemos el valor del parámetro 'monto'
    const monto = params.get('monto');
    const moneda = params.get('moneda');

    // 3. Verificamos si el monto existe
    if (monto && moneda) {
        // --- CORRECCIÓN 1: Usar 'amount' en lugar de 'monto' ---
        // 4. Lo ponemos en el <span> que tiene el id "amount"
        document.getElementById('amount').textContent = monto;
        document.getElementById('moneda').textContent = moneda;
    } else {
        // Si no se pasó ningún monto, mostramos un error
        document.getElementById('amount').textContent = "Error";
        document.getElementById('moneda').textContent = "Error";
    }
};

// Escuchar el envío del formulario (Paso 1)
form.addEventListener('submit', async (e) => {
    e.preventDefault(); // Evitar que la página se recargue
    log('Iniciando pago...');
    submitButton.disabled = true;

    const sendingWalletUrl = sendingWalletInput.value;
    
    // --- CORRECCIÓN 2: Usar .textContent en lugar de .value ---
    // Los <span> no tienen .value (eso es para inputs), tienen .textContent
    let amount = amountDisplay.textContent; 
    amount += 10;

    try {
        // Enviar los datos al backend para ejecutar los Pasos 1-6
        const response = await fetch('http://localhost:3000/start-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // Ahora 'amount' tendrá el valor correcto (ej: "1000")
            body: JSON.stringify({ sendingWalletUrl, amount }), 
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Falló el inicio de pago');
        }

        const data = await response.json();
        
        // Guardar los datos necesarios para el Paso 2
        storedGrant = data.grant;
        storedQuote = data.quote;

        log('--- ¡ACCIÓN REQUERIDA! ---');
        log('Visita esta URL en tu navegador para aprobar el pago:');
        log(storedGrant.interact.redirect);
        log('--------------------------');
        log('Cuando hayas aprobado, vuelve a esta pestaña y presiona el botón verde.');

        // Mostrar el botón del Paso 2 y ocultar el del Paso 1
        submitButton.style.display = 'none';
        completeButton.style.display = 'block';

        // Opcional: Abrir la URL de aprobación en una nueva pestaña
        window.open(storedGrant.interact.redirect, '_blank');

    } catch (error) {
        log(`Error: ${error.message}`);
        submitButton.disabled = false;
    }
});

// Escuchar el clic en el botón de Completar (Paso 2)
completeButton.addEventListener('click', async () => {
    log('Completando pago...');
    completeButton.disabled = true;

    try {
        // Enviar los datos guardados al backend para ejecutar los Pasos 8-9
        const response = await fetch('http://localhost:3000/complete-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                grant: storedGrant, 
                quote: storedQuote,
                sendingWalletUrl: sendingWalletInput.value // Enviar de nuevo
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Falló al completar el pago');
        }

        const data = await response.json();
        log('¡PAGO COMPLETO!'); 
        //log(JSON.stringify(data.outgoingPayment, null, 2));

    } catch (error) {
        log(`Error: ${error.message}`);
        completeButton.disabled = false;
    }
});

// Función simple para mostrar logs en la página
function log(message) {
    logOutput.textContent += message + '\n\n';
    logOutput.scrollTop = logOutput.scrollHeight; // Auto-scroll
}