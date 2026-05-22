import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { initializeDatabase } from './config/database';
import { initializeFirebase } from './config/firebase';
import authRoutes from './routes/authRoutes';
import notificationRoutes from './routes/notificationRoutes';
import productRoutes from './routes/productRoutes';
import { processExpiredAuctions } from './services/notificationService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rotas
app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/notifications', notificationRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK',
    timestamp: new Date().toISOString(),
  });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Erro:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// Inicializar servidor
const startServer = async () => {
  try {
    await initializeDatabase();
    initializeFirebase();

    await processExpiredAuctions();
    // start scheduler to close auctions exactly at expiration
    const expirationScheduler = await import('./jobs/expirationScheduler');
    await expirationScheduler.start();
    // mount debug routes
    try {
      const debugRoutes = (await import('./routes/debugRoutes')).default;
      app.use('/debug', debugRoutes);
    } catch (err) {
      console.warn('Não foi possível montar rotas de debug:', err);
    }
    setInterval(() => {
      processExpiredAuctions().catch((error) => {
        console.error('Erro ao processar leilões expirados:', error);
      });
    }, 60_000);
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

startServer();
