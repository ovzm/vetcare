import app from "./app.js";
import prisma from "./config/prisma.js";

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});

// Encerra a conexão com o banco ao desligar o servidor
async function desligar() {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
}
process.on("SIGINT", desligar);
process.on("SIGTERM", desligar);
