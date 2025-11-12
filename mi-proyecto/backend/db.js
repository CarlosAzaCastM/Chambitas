// En /backend/db.js

const mysql = require('mysql2/promise');

// Crea un "pool" de conexiones
// Un pool gestiona varias conexiones a la vez para que no tengas que 
// abrir y cerrar una por cada consulta, lo cual es mucho más rápido.
const pool = mysql.createPool({
  host: 'localhost',         // La dirección de tu servidor de BD
  user: 'root',              // Tu usuario de MySQL (a menudo 'root')
  password: 'Ambar72$', // La contraseña que pusiste en MySQL
  database: 'chambitasdb',     // El nombre de tu base de datos
  waitForConnections: true,
  connectionLimit: 10,       // Número de conexiones que el pool puede manejar
  queueLimit: 0
});

console.log('Pool de conexiones a MySQL creado.');

// Exportamos el pool para poder usarlo en otros archivos
module.exports = pool;