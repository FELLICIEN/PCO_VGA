const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const router = express.Router();

// Inscription
router.post('/register', async (req, res) => {
    const { email, password, nom, prenom, telephone } = req.body;

    if (!email || !password || !nom || !prenom) {
        return res.status(400).json({ message: 'Veuillez fournir email, mot de passe, nom et prénom.' });
    }

    try {
        // Vérifier si l'utilisateur existe déjà
        const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (rows.length > 0) {
            return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
        }

        // Hasher le mot de passe
        const hash = await bcrypt.hash(password, 10);

        // Insérer le nouvel utilisateur
        const requete = 'INSERT INTO users (email, password, nom, prenom, telephone, role) VALUES (?, ?, ?, ?, ?, ?)';
        const [result] = await pool.query(requete,
            [email, hash, nom, prenom, telephone, 'client']
        );

        // Créer la charge utile (payload) pour le token
        const user = { id: result.insertId, email, nom, prenom, role: 'client', avatar: null };

        // Signer le JWT
        const token = jwt.sign(user,
            process.env.JWT_SECRET,
            { expiresIn: '24h' });

        // Envoyer la réponse
        res.status(201).json({ user, token });
    } catch (err) {
        console.error("Erreur lors de l'inscription:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

// Connexion
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Veuillez fournir un email et un mot de passe.' });
    }

    try {
        // Trouver l'utilisateur par email
        const requete = 'SELECT * FROM users WHERE email = ?';
        const [rows] = await pool.query(requete, [email]);
        if (rows.length === 0) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
        }

        const user = rows[0];

        // Comparer le mot de passe
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
        }

        // Créer la charge utile (payload) pour le token
        const userPayload = {
            id: user.id, email: user.email, nom: user.nom, prenom: user.prenom, role: user.role, avatar: user.avatar
        };

        // Signer et envoyer le JWT
        const token = jwt.sign(userPayload, process.env.JWT_SECRET, { expiresIn: '24h' });

        res.json({ user: userPayload, token });
    } catch (err) {
        console.error("Erreur lors de la connexion:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

module.exports = router;
