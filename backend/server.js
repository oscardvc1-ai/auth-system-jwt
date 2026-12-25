const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { limiteGeneral } = require('./limites');
const dotenv = require('dotenv');

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
dotenv.config();

const app = express();

app.set('trust proxy', 1); // Render pone un proxy delante: así se ve la IP real
app.use(helmet());
// Solo estas webs pueden llamar a la API desde un navegador.
app.use(cors({ origin: ['http://localhost:5173', 'https://auth-system-jwt.vercel.app'] }));
app.use(limiteGeneral);
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Auth System API running'
  });
});

const PORT = process.env.PORT || 4000;

// Con los tests se importa la app sin arrancar nada.
if (require.main === module) {
  connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
