const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cron = require('node-cron');
const cors = require('cors'); // <- 1. Importa o CORS
const app = express();
app.use(cors()); // <- 2. Libera o acesso para qualquer Frontend
const prisma = new PrismaClient();
app.use(express.json());

// Rota POST: Usada para CRIAR dados no banco
app.post('/monitores', async (request, response) => {
  const { url } = request.body;

  // O Prisma salva no banco de dados usando JavaScript
  const novoMonitor = await prisma.monitor.create({
    data: {
      url: url
    }
  });

  return response.json(novoMonitor);
});

// Rota GET: Usada para BUSCAR dados do banco
app.get('/monitores', async (request, response) => {
  const monitores = await prisma.monitor.findMany();
  
  return response.json(monitores);
});

// Rota DELETE: Usada para APAGAR um dado específico do banco
app.delete('/monitores/:id', async (request, response) => {
  // Pegamos o ID que o usuário mandou na URL
  const { id } = request.params;

  try {
    // Mandamos o Prisma deletar o monitor com esse ID exato
    await prisma.monitor.delete({
      where: {
        id: id
      }
    });

    return response.json({ mensagem: "Monitor deletado com sucesso!" });
  } catch (erro) {
    return response.status(400).json({ erro: "Monitor não encontrado ou já deletado." });
  }
});

// Agendador: Os asteriscos significam "A cada minuto"
cron.schedule('* * * * *', async () => {
  console.log('⏰ Iniciando a verificação automática dos sites...');

  // 1. Busca todos os monitores cadastrados no banco
  const monitores = await prisma.monitor.findMany();

  // 2. Faz um loop para testar cada um deles
  for (const monitor of monitores) {
    try {
      // O fetch simula um usuário acessando o site
      const resposta = await fetch(monitor.url);

      if (resposta.ok) {
        // Se a resposta for boa (200 OK), atualiza o banco para ONLINE
        await prisma.monitor.update({
          where: { id: monitor.id },
          data: { status: 'online' }
        });
        console.log(`✅ [ONLINE] ${monitor.url}`);
      } else {
        // Se o site retornar erro (ex: 404, 500)
        throw new Error('Falha na requisição');
      }
    } catch (erro) {
      // Se a conexão cair, ou o site não existir, cai aqui e atualiza para OFFLINE
      await prisma.monitor.update({
        where: { id: monitor.id },
        data: { status: 'offline' }
      });
      console.log(`❌ [OFFLINE] ${monitor.url}`);
    }
  }
});

app.listen(3000, () => {
  console.log('🚀 Servidor conectado ao Banco e rodando em http://localhost:3000');
});