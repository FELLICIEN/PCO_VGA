const express = require('express');
const pool = require('../db');
const { verifyToken, isAdmin } = require('../middleware/auth.js');
const router = express.Router();

// Ajouter une réservation (utilisateur authentifié)
router.post('/', verifyToken, async (req, res) => {
    const { type, date, heure, nb_personnes, nb_nuits, chambre_id, plat_id, message } = req.body;
    const user_id = req.user.id; // prend l'ID de l'utilisateur connecté

    try {
        const requete = `
            INSERT INTO reservations 
            (user_id, type, date, heure, nb_personnes, nb_nuits, chambre_id, plat_id, message) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const [result] = await pool.query(requete, [
            user_id, type, date, heure, nb_personnes, nb_nuits, chambre_id, plat_id, message
        ]);

        res.status(201).json({ message: 'Réservation créée', id: result.insertId });
    } catch (err) {
        console.error("Erreur lors de l'ajout d'une réservation:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

// Récupérer toutes les réservations (admin uniquement)
router.get('/', isAdmin, async (req, res) => {
    try {
        const requete = `
            SELECT r.*, u.nom, u.prenom, u.email, 
                   c.nom as chambre_nom, c.prix as chambre_prix, c.image as chambre_image,
                   p.nom as plat_nom, p.prix as plat_prix, p.image as plat_image
            FROM reservations r 
            JOIN users u ON r.user_id = u.id 
            LEFT JOIN chambres c ON r.chambre_id = c.id
            LEFT JOIN plats p ON r.plat_id = p.id
            ORDER BY r.date DESC, r.heure DESC`;
        const [rows] = await pool.query(requete);
        res.json(rows);
    } catch (err) {
        console.error("Erreur lors de la récupération de toutes les réservations:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

// Récupérer les réservations d'un utilisateur
router.get('/user/:user_id', verifyToken, async (req, res) => {
    const requestedUserId = parseInt(req.params.user_id, 10);

    // Vérifier que l'utilisateur est soit le propriétaire, soit admin
    if (req.user.id !== requestedUserId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Accès non autorisé à ces ressources.' });
    }

    try {
        const requete = `
            SELECT r.*, 
                   c.nom as chambre_nom, c.prix as chambre_prix, c.image as chambre_image,
                   p.nom as plat_nom, p.prix as plat_prix, p.image as plat_image
            FROM reservations r
            LEFT JOIN chambres c ON r.chambre_id = c.id
            LEFT JOIN plats p ON r.plat_id = p.id
            WHERE r.user_id = ? ORDER BY r.date DESC, r.heure DESC`;
        const [rows] = await pool.query(requete, [requestedUserId]);
        res.json(rows);
    } catch (err) {
        console.error(`Erreur lors de la récupération des réservations pour l'utilisateur ${requestedUserId}:`, err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

// Mettre à jour le statut d'une réservation (admin)
router.put('/:id/status', isAdmin, async (req, res) => {
    const { id } = req.params;
    const { statut } = req.body;

    if (!['en attente', 'confirmée', 'annulée'].includes(statut)) {
        return res.status(400).json({ message: 'Statut non valide.' });
    }

    try {
        const requete = 'UPDATE reservations SET statut = ? WHERE id = ?';
        const [result] = await pool.query(requete, [statut, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Réservation non trouvée.' });
        }

        res.json({ message: 'Statut de la réservation mis à jour.' });
    } catch (err) {
        console.error("Erreur lors de la mise à jour du statut:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

module.exports = router;
