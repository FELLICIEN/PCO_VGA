const jwt = require('jsonwebtoken');

// Vérifie que le token JWT est valide
function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Accès non autorisé, token manquant ou mal formé.' });
    }

    const token = authHeader.split(' ')[1];
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ message: 'Token invalide.' });
        req.user = decoded;
        next();
    });
}

// Vérifie si l’utilisateur est admin
// Ce middleware vérifie d'abord le token, puis le rôle.
function isAdmin(req, res, next) {
    verifyToken(req, res, () => {
        if (req.user && req.user.role === 'admin') {
            next();
        } else {
            res.status(403).json({ message: 'Accès refusé. Rôle administrateur requis.' });
        }
    });
}

module.exports = { verifyToken, isAdmin };
