const express = require('express');
const db = require('./database');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
    res.send("Servidor do Banco de Doações funcionando!");
});


app.get('/usuarios', (req, res) => {
    db.all("SELECT * FROM usuarios", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/usuarios', (req, res) => {
    const { nome, email } = req.body;
    if (!nome || !email) return res.status(400).json({ error: "Nome e email obrigatórios" });

    db.run("INSERT INTO usuarios (nome, email) VALUES (?, ?)", [nome, email], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, nome, email });
    });
});

app.put('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const { nome, email } = req.body;
    db.run("UPDATE usuarios SET nome = ?, email = ? WHERE id = ?", [nome, email, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Usuário não encontrado" });
        res.json({ message: "Usuário atualizado" });
    });
});

app.delete('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    db.run("DELETE FROM usuarios WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Usuário não encontrado" });
        res.json({ message: "Usuário deletado" });
    });
});


app.get('/doacoes', (req, res) => {
    const { tipo } = req.query;
    let query = `
        SELECT d.id, d.tipo, d.quantidade, d.data, u.nome AS usuario
        FROM doacoes d
        LEFT JOIN usuarios u ON d.usuario_id = u.id
    `;
    const params = [];
    if (tipo) {
        query += " WHERE d.tipo = ?";
        params.push(tipo);
    }
    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/doacoes', (req, res) => {
    const { tipo, quantidade, usuario_id } = req.body;
    if (!tipo || !quantidade || !usuario_id) 
        return res.status(400).json({ error: "Tipo, quantidade e usuário são obrigatórios" });

    db.run("INSERT INTO doacoes (tipo, quantidade, usuario_id) VALUES (?, ?, ?)", 
        [tipo, quantidade, usuario_id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, tipo, quantidade, usuario_id });
    });
});

app.put('/doacoes/:id', (req, res) => {
    const { id } = req.params;
    const { tipo, quantidade, usuario_id } = req.body;
    db.run("UPDATE doacoes SET tipo = ?, quantidade = ?, usuario_id = ? WHERE id = ?", 
        [tipo, quantidade, usuario_id, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Doação não encontrada" });
        res.json({ message: "Doação atualizada" });
    });
});

app.delete('/doacoes/:id', (req, res) => {
    const { id } = req.params;
    db.run("DELETE FROM doacoes WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Doação não encontrada" });
        res.json({ message: "Doação deletada" });
    });
});

app.get('/pedidos', (req, res) => {
    const query = `
        SELECT p.id, p.item, p.quantidade, p.data,
               u.nome AS usuario
        FROM pedidos p
        LEFT JOIN usuarios u ON p.usuario_id = u.id
    `;

    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});


app.post('/pedidos', (req, res) => {
    const { item, quantidade, usuario_id } = req.body;

    if (!item || !quantidade || !usuario_id)
        return res.status(400).json({ error: "Item, quantidade e usuário são obrigatórios" });

    db.run(`
        INSERT INTO pedidos (item, quantidade, usuario_id)
        VALUES (?, ?, ?)
    `, [item, quantidade, usuario_id], function(err) {
        if (err) return res.status(500).json({ error: err.message });

        res.json({
            id: this.lastID,
            item,
            quantidade,
            usuario_id
        });
    });
});

app.put('/pedidos/:id', (req, res) => {
    const { id } = req.params;
    const { item, quantidade, usuario_id } = req.body;

    db.run(`
        UPDATE pedidos
        SET item = ?, quantidade = ?, usuario_id = ?
        WHERE id = ?
    `, [item, quantidade, usuario_id, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0)
            return res.status(404).json({ error: "Pedido não encontrado" });

        res.json({ message: "Pedido atualizado com sucesso" });
    });
});


app.delete('/pedidos/:id', (req, res) => {
    const { id } = req.params;

    db.run("DELETE FROM pedidos WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0)
            return res.status(404).json({ error: "Pedido não encontrado" });

        res.json({ message: "Pedido deletado com sucesso" });
    });
});


app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});
