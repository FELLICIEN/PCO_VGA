const express = require('express');
const pool = require('../db');
const { verifyToken } = require('../middleware/auth.js');
const router = express.Router();

// GET /api/commentaires/blog/:blog_id - Récupérer les commentaires pour un article de blog
router.get('/blog/:blog_id', async (req, res) => {
    try {
        const { blog_id } = req.params;
        const query = `
            SELECT c.id, c.contenu, c.date_publication, c.user_id, u.prenom, u.nom, u.avatar
            FROM commentaires c
            JOIN users u ON c.user_id = u.id
            WHERE c.blog_id = ?
            ORDER BY c.date_publication DESC
        `;
        const [commentaires] = await pool.query(query, [blog_id]);
        res.json(commentaires);
    } catch (err) {
        console.error("Erreur lors de la récupération des commentaires:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

// POST /api/commentaires - Ajouter un commentaire (utilisateur authentifié)
router.post('/', verifyToken, async (req, res) => {
    const { contenu, blog_id } = req.body;
    const user_id = req.user.id;

    if (!contenu || !blog_id) {
        return res.status(400).json({ message: 'Le contenu et l\'ID du blog sont requis.' });
    }

    try {
        const query = 'INSERT INTO commentaires (contenu, blog_id, user_id) VALUES (?, ?, ?)';
        const [result] = await pool.query(query, [contenu, blog_id, user_id]);

        // Récupérer le commentaire fraîchement créé pour le renvoyer avec les infos utilisateur
        const [newCommentRows] = await pool.query(`
            SELECT c.id, c.contenu, c.date_publication, c.user_id, u.prenom, u.nom, u.avatar
            FROM commentaires c
            JOIN users u ON c.user_id = u.id
            WHERE c.id = ?
        `, [result.insertId]);

        res.status(201).json(newCommentRows[0]);
    } catch (err) {
        console.error("Erreur lors de l'ajout du commentaire:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});

// DELETE /api/commentaires/:id - Supprimer un commentaire (propriétaire ou admin)
router.delete('/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    const user = req.user;

    try {
        // Vérifier si l'utilisateur est le propriétaire ou un admin
        const [commentRows] = await pool.query('SELECT user_id FROM commentaires WHERE id = ?', [id]);
        if (commentRows.length === 0) {
            return res.status(404).json({ message: 'Commentaire non trouvé.' });
        }

        const comment = commentRows[0];
        if (comment.user_id !== user.id && user.role !== 'admin') {
            return res.status(403).json({ message: 'Action non autorisée.' });
        }

        await pool.query('DELETE FROM commentaires WHERE id = ?', [id]);
        res.status(200).json({ message: 'Commentaire supprimé avec succès.' });
    } catch (err) {
        console.error("Erreur lors de la suppression du commentaire:", err);
        res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
});


module.exports = router;
