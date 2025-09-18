const express = require('express');
const pool = require('../db');
const { verifyToken, isAdmin } = require('../middleware/auth.js');
const upload = require('../middleware/upload.js');
const router = express.Router();

// Récupérer tous les utilisateurs (admin)
router.get('/', isAdmin, async (req, res) => {
    try {
        const requete = 'SELECT id, email, nom, prenom, telephone, avatar, role, created_at FROM users';
        const [rows] = await pool.query(requete);
        res.json(rows);
    } catch (err) {
        console.error("Erreur lors de la récupération de tous les utilisateurs:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

// Récupérer un utilisateur par ID
router.get('/:id', verifyToken, async (req, res) => {
    const requestedUserId = parseInt(req.params.id, 10);

    // Seul un admin ou l'utilisateur lui-même peut voir ses informations
    if (req.user.id !== requestedUserId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Accès non autorisé à ces ressources.' });
    }

    try {
        const requete = 'SELECT id, email, nom, prenom, telephone, avatar, role, created_at FROM users WHERE id = ?';
        const [rows] = await pool.query(requete, [requestedUserId]);
        if (rows.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });
        res.json(rows[0]);
    } catch (err) {
        console.error(`Erreur lors de la récupération de l'utilisateur ${requestedUserId}:`, err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

// Mettre à jour l'avatar d'un utilisateur
router.put('/:id/avatar', verifyToken, upload.single('avatar'), async (req, res) => {
    const requestedUserId = parseInt(req.params.id, 10);

    // Seul l'utilisateur lui-même peut changer son avatar
    if (req.user.id !== requestedUserId) {
        return res.status(403).json({ message: 'Action non autorisée.' });
    }

    if (!req.file) {
        return res.status(400).json({ message: 'Aucun fichier fourni.' });
    }

    const avatarPath = '/uploads/' + req.file.filename;

    try {
        const query = 'UPDATE users SET avatar = ? WHERE id = ?';
        await pool.query(query, [avatarPath, requestedUserId]);

        res.json({ message: 'Avatar mis à jour avec succès.', avatar: avatarPath });
    } catch (err) {
        console.error(`Erreur lors de la mise à jour de l'avatar pour l'utilisateur ${requestedUserId}:`, err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

module.exports = router;
