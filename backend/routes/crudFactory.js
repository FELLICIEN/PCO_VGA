const express = require('express');
const pool = require('../db');
const multer = require('multer');
const { isAdmin } = require('../middleware/auth.js');
const upload = require('../middleware/upload.js');

/**
 * Crée un routeur Express avec des points de terminaison CRUD complets pour une table de base de données.
 * @param {object} config - L'objet de configuration.
 * @param {string} config.tableName - Le nom de la table dans la base de données (ex: 'plats').
 * @param {string} config.singleName - Le nom au singulier de la ressource (ex: 'Plat').
 * @param {string[]} config.columns - Un tableau des noms de colonnes (sans 'id' et 'image').
 * @param {string} [config.orderBy] - Clause ORDER BY optionnelle pour la route GET all (ex: 'date_publication DESC').
 * @returns {express.Router} - Le routeur Express configuré.
 */
function createCrudRouter({ tableName, singleName, columns, orderBy }) {
    const router = express.Router();
    const capitalizedName = singleName.charAt(0).toUpperCase() + singleName.slice(1);

    // Middleware pour le téléversement d'image
    const uploadMiddleware = upload.single('image');

    // Middleware pour gérer les erreurs de Multer de manière centralisée
    const handleUpload = (req, res, next) => {
        uploadMiddleware(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({ message: 'Le fichier est trop volumineux. La taille maximale est de 5MB.' });
                }
                // Pour les autres erreurs Multer (ex: trop de fichiers)
                return res.status(400).json({ message: `Erreur de téléversement: ${err.message}` });
            } else if (err) {
                // Ceci intercepte l'erreur de notre fileFilter personnalisé
                return res.status(400).json({ message: err.message });
            }
            next();
        });
    };

    // GET /api/[tableName] - Récupérer tous les éléments
    router.get('/', async (req, res) => {
        try {
            const query = `SELECT * FROM ${tableName}` + (orderBy ? ` ORDER BY ${orderBy}` : '');
            const [rows] = await pool.query(query);
            res.json(rows);
        } catch (err) {
            console.error(`Erreur lors de la récupération des ${tableName}:`, err);
            res.status(500).json({ message: 'Erreur du serveur', error: err.message });
        }
    });

    // GET /api/[tableName]/:id - Récupérer un élément par ID
    router.get('/:id', async (req, res) => {
        try {
            const [rows] = await pool.query(`SELECT * FROM ${tableName} WHERE id = ?`, [req.params.id]);
            if (rows.length === 0) {
                return res.status(404).json({ message: `${capitalizedName} non trouvé(e).` });
            }
            res.json(rows[0]);
        } catch (err) {
            console.error(`Erreur lors de la récupération de ${singleName}:`, err);
            res.status(500).json({ message: 'Erreur du serveur', error: err.message });
        }
    });

    // POST /api/[tableName] - Créer un nouvel élément
    router.post('/', isAdmin, handleUpload, async (req, res) => {
        const values = columns.map(col => req.body[col]);
        const fields = [...columns, 'image'];
        values.push(req.file ? '/uploads/' + req.file.filename : null);

        const placeholders = fields.map(() => '?').join(', ');
        const query = `INSERT INTO ${tableName} (${fields.join(', ')}) VALUES (${placeholders})`;

        try {
            const [result] = await pool.query(query, values);
            res.status(201).json({ id: result.insertId });
        } catch (err) {
            console.error(`Erreur lors de l'ajout d'un(e) ${singleName}:`, err);
            res.status(500).json({ message: 'Erreur du serveur', error: err.message });
        }
    });

    // PUT /api/[tableName]/:id - Mettre à jour un élément
    router.put('/:id', isAdmin, handleUpload, async (req, res) => {
        const { id } = req.params;
        const imagePath = req.file ? '/uploads/' + req.file.filename : req.body.currentImage;
        const values = columns.map(col => req.body[col]);
        const setClause = [...columns.map(col => `${col} = ?`), 'image = ?'].join(', ');

        try {
            const query = `UPDATE ${tableName} SET ${setClause} WHERE id = ?`;
            const [result] = await pool.query(query, [...values, imagePath, id]);
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: `${capitalizedName} non trouvé(e).` });
            }
            res.json({ message: `${capitalizedName} mis(e) à jour avec succès.` });
        } catch (err) {
            console.error(`Erreur lors de la mise à jour d'un(e) ${singleName}:`, err);
            res.status(500).json({ message: 'Erreur du serveur', error: err.message });
        }
    });

    // DELETE /api/[tableName]/:id - Supprimer un élément
    router.delete('/:id', isAdmin, async (req, res) => {
        const { id } = req.params;
        try {
            const query = `DELETE FROM ${tableName} WHERE id = ?`;
            const [result] = await pool.query(query, [id]);
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: `${capitalizedName} non trouvé(e).` });
            }
            res.status(200).json({ message: `${capitalizedName} supprimé(e) avec succès.` });
        } catch (err) {
            console.error(`Erreur lors de la suppression d'un(e) ${singleName}:`, err);
            res.status(500).json({ message: 'Erreur du serveur', error: err.message });
        }
    });

    return router;
}

module.exports = createCrudRouter;