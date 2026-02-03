import express from 'express';
import { AppDataSource } from './database/data-source';
import { config } from './config/index';
import { errorHandler } from './middlewares/errorHandler';
import categoriaRoutes from './routes/categoriaRoutes';
import produtoRoutes from './routes/produtoRoutes';

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rotas de saúde
app.get('/health', (req, res) => {
  res.json({ status: 'API rodando com sucesso!' });
});

// Rotas da API
app.use('/api/categorias', categoriaRoutes);
app.use('/api/produtos', produtoRoutes);

// Rota 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Rota ${req.path} não encontrada`,
  });
});

// Middleware de tratamento de erros (deve ser o último)
app.use(errorHandler);

// Inicializar banco de dados e servidor
const startServer = async () => {
  try {
    console.log('Conectando ao banco de dados...');
    await AppDataSource.initialize();
    console.log('✓ Banco de dados conectado com sucesso!');

    app.listen(config.port, () => {
      console.log(`✓ Servidor rodando na porta ${config.port}`);
      console.log(`✓ Ambiente: ${config.node_env}`);
      console.log(`✓ Acesse http://localhost:${config.port}/health`);
    });
  } catch (error) {
    console.error('✗ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

startServer();

export default app;
