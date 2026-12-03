/*
  Instância única do Prisma Client para toda a aplicação.
  Lembre de rodar as migrations antes de subir o servidor:
    npm run prisma:migrate   (desenvolvimento)
    npm run prisma:deploy    (produção)
*/
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default prisma;
