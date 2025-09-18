const multer = require('multer');
const path = require('path');

// Configuration du stockage pour les fichiers uploadés
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Le dossier où les images seront sauvegardées
        cb(null, './uploads/');
    },
    filename: function (req, file, cb) {
        // Créer un nom de fichier unique pour éviter les conflits
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    }
});

// Filtre pour n'accepter que les images
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Type de fichier non supporté. Seules les images sont autorisées.'), false);
    }
};

// Initialisation de multer avec la configuration de stockage et le filtre
const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 5 }, // Limite la taille du fichier à 5MB
    fileFilter: fileFilter
});

module.exports = upload;