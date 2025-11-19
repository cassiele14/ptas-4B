const mongoose = require("mongoose");

async function conectaMongo() {
    try {
        await mongoose.connect("mongodb://localhost:27017/doacoes", {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log("MongoDB conectado com sucesso!");
    } catch (error) {
        console.error("Erro ao conectar ao MongoDB:", error);
    }
}

module.exports = conectaMongo;
    )
`);

module.exports = db;
