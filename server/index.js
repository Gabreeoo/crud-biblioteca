import process from 'node:process';
import app from './src/app.js';
import { initDatabase } from './src/config/database.js';

const PORT = process.env.PORT || 3001;

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor da Biblioteca rodando em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Falha ao inicializar o banco SQLite:', err);
    process.exit(1);
  });
