const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('banco_doacoes.db', (err) => {
    if (err) console.error("Erro ao conectar:", err);
    else console.log("Banco de doações conectado!");
});

db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE
    )
`);

db.run(`
    CREATE TABLE IF NOT EXISTS doacoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tipo TEXT NOT NULL,
        quantidade TEXT NOT NULL,
        usuario_id INTEGER,
        data DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id)
    )
`);

db.run(`
    CREATE TABLE IF NOT EXISTS pedidos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item TEXT NOT NULL,
        quantidade TEXT NOT NULL,
        usuario_id INTEGER,
        data DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id)
    )
`);

module.exports = db;
