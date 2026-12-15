<p align="center"><img src="docs/logo.svg" alt="Chambitas" width="120"></p>

# Chambitas

Marketplace web de «chambitas» (trabajos y servicios freelance) con pagos mediante Open Payments de Interledger: explora servicios populares, busca una chambita, publica la tuya y paga desde tu wallet.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?style=flat-square&logo=bootstrap&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Interledger](https://img.shields.io/badge/Interledger-Open_Payments-000000?style=flat-square&logo=interledger&logoColor=white)

## Características principales

- Página principal con buscador y catálogo de «chambitas» populares (categoría, precio desde y calificación).
- Páginas de detalle de servicio (`service_detail.html`), creación de chambita (`create_chambita.html`), perfil (`profile.html`) y pago (`pay.html`), con registro mediante modal de sign up.
- Backend en Express con CORS y JSON que inicia y completa pagos con el cliente autenticado de `@interledger/open-payments`:
  - `POST /start-payment` — obtiene las wallets de origen y destino y prepara el pago.
  - `POST /complete-payment` — completa el pago iniciado.
- Conexión a MySQL con `mysql2/promise` (pool de conexiones, base `chambitasdb` en local según `mi-proyecto/backend/db.js`).

## Tech Stack

- **Frontend:** HTML, CSS y JavaScript sin framework, con Bootstrap 5.3 e Bootstrap Icons vía CDN, en `mi-proyecto/`.
- **Backend:** Node.js + Express 5 y CORS, en `mi-proyecto/backend/` (`server.js`, `db.js`).
- **Base de datos:** MySQL (`mysql2`).
- **Pagos:** Interledger Open Payments (`@interledger/open-payments`).
- **Gestor de paquetes:** npm (`package-lock.json` en la raíz).

## Instalación y uso

Instala las dependencias desde la raíz del repositorio:

```bash
npm install
```

Frontend: sirve o abre las páginas estáticas de `mi-proyecto/` (la principal es `mi-proyecto/Index.html`), por ejemplo con cualquier servidor estático local.

Backend: el punto de entrada es `mi-proyecto/backend/server.js`:

```bash
node mi-proyecto/backend/server.js
```

Antes de levantarlo, revisa la configuración de wallets de Open Payments en `server.js` y la conexión a MySQL en `mi-proyecto/backend/db.js` (host local y base `chambitasdb`); el proyecto no incluye un `.env.example`, la configuración vive en el código.

## Estructura del proyecto

```
package.json               dependencias (Express, mysql2, Open Payments, CORS)
mi-proyecto/
├── Index.html             página principal y catálogo de chambitas
├── service_detail.html    detalle / búsqueda de chambitas
├── create_chambita.html   publicar una chambita
├── profile.html           perfil de usuario
├── pay.html               flujo de pago
├── script.js / client.js  lógica del frontend
├── style.css              estilos propios sobre Bootstrap
└── backend/
    ├── server.js          API de pagos Open Payments (Express)
    └── db.js              pool de conexión a MySQL
```
