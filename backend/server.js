const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Gérer la requête pour favicon.ico pour éviter les erreurs dans la console du navigateur
app.get('/favicon.ico', (req, res) => res.status(204).send());

// Import des routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/chambres', require('./routes/chambres'));
app.use('/api/commentaires', require('./routes/commentaires'));
app.use('/api/blogs', require('./routes/blogs'));
app.use('/api/galerie', require('./routes/galerie'));
app.use('/api/plats', require('./routes/plats'));
app.use('/api/boissons', require('./routes/boissons'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Serveur backend VGA lancé sur http://localhost:${PORT}`);
});
