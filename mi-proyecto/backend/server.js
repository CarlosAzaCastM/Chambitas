import { createAuthenticatedClient, isFinalizedGrant } from "@interledger/open-payments";
import fs from "fs";
import express from "express";
import cors from "cors";

// --- Configuración Fija ---
const CLIENT_WALLET_URL = "https://ilp.interledger-test.dev/cacm";
const CLIENT_KEY_ID = "7451482c-fd00-44ac-8f64-ef4ed9b944ba";
// La wallet receptora FIJA que mencionaste
const FIXED_RECEIVING_WALLET_URL = "https://ilp.interledger-test.dev/bobieurope"; 

// Cargar la clave privada UNA VEZ al iniciar
const privateKey = fs.readFileSync("private.key", "utf8");

// Inicializar el servidor web
const app = express();
app.use(cors()); // Permite que el frontend (en otro puerto) hable con el backend
app.use(express.json()); // Permite leer JSON en las solicitudes

let client; // Declarar el cliente aquí para que esté disponible en todas las rutas



/**
 * Endpoint para el PASO 1: Iniciar el pago (Pasos 1-6 del script)
 */
app.post('/start-payment', async (req, res) => {
    try {
        const { sendingWalletUrl, amount} = req.body;
        
        if (!sendingWalletUrl || !amount) {
            return res.status(400).json({ message: "Faltan sendingWalletUrl o amount" });
        }

        // --- Flujo de Pago (Pasos 1-6) ---
        
        // 1. Obtener datos de las wallets
        const sendingWalletAddress = await client.walletAddress.get({ url: sendingWalletUrl });
        const receivingwalletAddress = await client.walletAddress.get({ url: FIXED_RECEIVING_WALLET_URL });

        // 2. Obtener concesión para pago entrante
        const incomingPaymentGrant = await client.grant.request(
            { url: receivingwalletAddress.authServer },
            { access_token: { access: [{ type: "incoming-payment", actions: ["create"] }] } }
        );
        if (!isFinalizedGrant(incomingPaymentGrant)) {
            throw new Error("Concesión de pago entrante no finalizada");
        }

        // 3. Crear pago entrante
        const incomingPayment = await client.incomingPayment.create(
            { url: receivingwalletAddress.resourceServer, accessToken: incomingPaymentGrant.access_token.value },
            {
                walletAddress: receivingwalletAddress.id,
                incomingAmount: {
                    assetCode: receivingwalletAddress.assetCode,
                    assetScale: receivingwalletAddress.assetScale,
                    value: amount, // Usar el monto del formulario
                },
            }
        );

        // 4. Obtener concesión para cotización
        const quoteGrant = await client.grant.request(
            { url: sendingWalletAddress.authServer },
            { access_token: { access: [{ type: "quote", actions: ["create"] }] } }
        );
        if (!isFinalizedGrant(quoteGrant)) {
            throw new Error("Concesión de cotización no finalizada");
        }

        // 5. Crear cotización
        const quote = await client.quote.create(
            // NOTA: El tutorial de OP dice receivingwalletAddress.resourceServer, 
            // pero a menudo es sendingWalletAddress.resourceServer. Ajusta si falla.
            { url: sendingWalletAddress.resourceServer, accessToken: quoteGrant.access_token.value },
            {
                walletAddress: sendingWalletAddress.id,
                receiver: incomingPayment.id,
                method: "ilp",
            }
        );

        // 6. Obtener concesión de pago saliente
        const outgoingPaymentGrant = await client.grant.request(
            { url: sendingWalletAddress.authServer },
            {
                access_token: {
                    access: [{
                        type: "outgoing-payment",
                        actions: ["create"],
                        limits: { debitAmount: quote.debitAmount },
                        identifier: sendingWalletAddress.id,
                    }]
                },
                interact: { start: ["redirect"] },
            }
        );

        // ¡ÉXITO DEL PASO 1!
        // Enviar la concesión y la cotización de vuelta al frontend
        // El frontend usará "interact.redirect" y guardará el resto
        res.json({ grant: outgoingPaymentGrant, quote: quote });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});


/**
 * Endpoint para el PASO 2: Completar el pago (Pasos 8-9 del script)
 */
app.post('/complete-payment', async (req, res) => {
    try {
        // Recibir los datos que el frontend guardó
        const { grant, quote, sendingWalletUrl } = req.body;

        if (!grant || !quote || !sendingWalletUrl) {
            return res.status(400).json({ message: "Faltan grant, quote o sendingWalletUrl" });
        }
        
        // --- Flujo de Pago (Pasos 8-9) ---

        // ---- INICIO DE LA CORRECCIÓN ----
        // 7.5 (NUEVO) Re-obtener los detalles de la wallet del remitente
        // Necesitamos esto para obtener la URL de 'resourceServer'
        const sendingWalletAddress = await client.walletAddress.get({ 
            url: sendingWalletUrl 
        });
        // ---- FIN DE LA CORRECCIÓN ----


        // 8. Finalizar la concesión (esto es lo que hacía tu 'rl.question')
        const finalizedOutgoingPaymentGrant = await client.grant.continue({
            url: grant.continue.uri,
            accessToken: grant.continue.access_token.value,
        });
        
        if (!isFinalizedGrant(finalizedOutgoingPaymentGrant)) {
            throw new Error("La concesión saliente no se finalizó. ¿Aprobaste el pago en la web?");
        }

        // 9. Crear el pago saliente (¡enviar el dinero!)
        const outgoingPayment = await client.outgoingPayment.create(
            { 
                // ---- CORRECCIÓN AQUÍ ----
                url: sendingWalletAddress.resourceServer, // Usar el resourceServer
                accessToken: finalizedOutgoingPaymentGrant.access_token.value 
            },
            {
                // ---- CORRECCIÓN AQUÍ ----
                walletAddress: sendingWalletAddress.id, // Usar el id (o quote.walletAddress)
                quoteId: quote.id,
            }
        );

        // ¡ÉXITO FINAL!
        res.json({ outgoingPayment });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});


// Función para iniciar el servidor
const startServer = async () => {
    try {
        console.log("Autenticando cliente con Open Payments...");
        // b. Crear la instancia del cliente autenticado
        client = await createAuthenticatedClient({
            walletAddressUrl: CLIENT_WALLET_URL,
            privateKey: privateKey,
            keyId: CLIENT_KEY_ID,
        });
        console.log("Cliente autenticado con éxito.");

        // Iniciar el servidor Express
        const port = 3000;
        app.listen(port, () => {
            console.log(`Servidor de backend escuchando en http://localhost:${port}`);
            console.log("Abre 'index.html' en tu navegador para usar el formulario.");
        });

    } catch (error) {
        console.error("Error al iniciar el servidor:", error);
    }
};

startServer();