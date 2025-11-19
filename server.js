const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

mongoose.connect("mongodb://localhost:27017/bancoDoacoes")

  .then(() => console.log("MongoDB conectado!"))
  .catch(err => console.log(err));

const CounterSchema = new mongoose.Schema({
  name: String,
  value: Number
});
const Counter = mongoose.model("Counter", CounterSchema);

async function getId(counterName) {
  let counter = await Counter.findOne({ name: counterName });

  if (!counter) {
    counter = new Counter({ name: counterName, value: 1 });
    await counter.save();
    return 1;
  }

  counter.value++;
  await counter.save();
  return counter.value;
}

const UsuarioSchema = new mongoose.Schema({
  id: Number,
  nome: String
});
const Usuario = mongoose.model("Usuario", UsuarioSchema);

const DoacaoSchema = new mongoose.Schema({
  id: Number,
  tipo: String,
  quantidade: String,
  usuarioId: Number
});
const Doacao = mongoose.model("Doacao", DoacaoSchema);

const PedidoSchema = new mongoose.Schema({
  id: Number,
  item: String,
  quantidade: Number,
  usuarioId: Number
});
const Pedido = mongoose.model("Pedido", PedidoSchema);

app.post("/usuarios", async (req, res) => {
  const novoId = await getId("usuarios");
  const usuario = new Usuario({
    id: novoId,
    nome: req.body.nome
  });
  await usuario.save();
  res.json({
    id: usuario.id,
    nome: usuario.nome
  });
});

app.get("/usuarios", async (req, res) => {
  const usuarios = await Usuario.find({}, { _id: 0, __v: 0 });
  res.json(usuarios);
});

app.put("/usuarios/:id", async (req, res) => {
  const usuario = await Usuario.findOneAndUpdate(
    { id: Number(req.params.id) },
    { nome: req.body.nome },
    { new: true, projection: { _id: 0, __v: 0 } }
  );
  if (!usuario) {
    res.json({ erro: "Usuário não encontrado" });
    return;
  }
  res.json(usuario);
});

app.delete("/usuarios/:id", async (req, res) => {
  await Usuario.deleteOne({ id: Number(req.params.id) });
  res.json({ message: "Usuário deletado" });
});

app.post("/doacoes", async (req, res) => {
  const novoId = await getId("doacoes");
  const doacao = new Doacao({
    id: novoId,
    tipo: req.body.tipo,
    quantidade: req.body.quantidade,
    usuarioId: req.body.usuarioId
  });
  await doacao.save();
  res.json({
    id: doacao.id,
    tipo: doacao.tipo,
    quantidade: doacao.quantidade,
    usuarioId: doacao.usuarioId
  });
});

app.get("/pedidos", async (req, res) => {
  const pedidos = await Pedido.find({}, { _id: 0, __v: 0 });
  res.json(pedidos);
});

app.put("/pedidos/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { item, quantidade, usuarioId } = req.body;

  if (!item || quantidade == null || !usuarioId) {
    return res.status(400).json({ erro: "item, quantidade e usuarioId são obrigatórios" });
  }

  const pedido = await Pedido.findOneAndUpdate(
    { id: id },
    { item, quantidade: Number(quantidade), usuarioId: Number(usuarioId) },
    { new: true, projection: { _id: 0, __v: 0 } }
  );

  if (!pedido) {
    return res.status(404).json({ erro: "Pedido não encontrado" });
  }

  res.json(pedido);
});


app.delete("/pedidos/:id", async (req, res) => {
  await Pedido.deleteOne({ id: Number(req.params.id) });
  res.json({ message: "Pedido deletado" });
});

app.post("/pedidos", async (req, res) => {
  const novoId = await getId("pedidos");
  const pedido = new Pedido({
    id: novoId,
    item: req.body.item,
    quantidade: req.body.quantidade,
    usuarioId: req.body.usuarioId
  });
  await pedido.save();
  res.json({
    id: pedido.id,
    item: pedido.item,
    quantidade: pedido.quantidade,
    usuarioId: pedido.usuarioId
  });
});

app.post("/pedidos", async (req, res) => {
  const { item, quantidade, usuarioId } = req.body;
  if (!item || quantidade == null || !usuarioId)
    return res.status(400).json({ erro: "item, quantidade e usuarioId são obrigatórios" });

  const usuario = await Usuario.findOne({ id: Number(usuarioId) });
  if (!usuario) return res.status(404).json({ erro: "Usuário não encontrado" });

  const last = await Pedido.findOne().sort({ id: -1 });
  const novoId = last ? last.id + 1 : 1;

  const pedido = new Pedido({
    id: novoId,
    item,
    quantidade: Number(quantidade),
    usuarioId: Number(usuarioId)
  });

  await pedido.save();

  res.json({
    id: pedido.id,
    item: pedido.item,
    quantidade: pedido.quantidade,
    usuarioId: pedido.usuarioId
  });
});

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});
