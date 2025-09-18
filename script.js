// Script commun pour la gestion utilisateur et réservation
// À adapter selon la page (voir les scripts de l'ancien index.html)

// Exemple : gestion de la déconnexion
function logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

// Exemple : affichage du nom utilisateur si connecté
function updateAuthUI() {
    const user = JSON.parse(localStorage.getItem('user'));
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');
    const accountLink = document.getElementById('account-link');
    const logoutLink = document.getElementById('logout-link');
    const userInfo = document.getElementById('user-info');
    const navAvatar = document.getElementById('nav-avatar');

    if (user) {
        loginLink.style.display = 'none';
        registerLink.style.display = 'none';
        accountLink.style.display = 'inline-block'; // Use inline-block for better alignment
        logoutLink.style.display = 'inline';
        userInfo.textContent = `Bonjour, ${user.prenom}`;

        if (navAvatar) {
            const API_URL = 'http://localhost:3001';
            if (user.avatar) {
                navAvatar.src = `${API_URL}${user.avatar}`;
            } else {
                navAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.prenom)}+${encodeURIComponent(user.nom)}&background=random&color=fff&size=40`;
            }
        }

    } else {
        loginLink.style.display = 'inline';
        registerLink.style.display = 'inline';
        accountLink.style.display = 'none';
        logoutLink.style.display = 'none';
        userInfo.textContent = '';
    }
}
document.addEventListener('DOMContentLoaded', updateAuthUI);

// Affichage dynamique des images de la galerie
document.addEventListener('DOMContentLoaded', async function () {
    const API_URL = 'http://localhost:3001';
    if (document.querySelector('.gallery')) {
        try {
            const res = await fetch(`${API_URL}/api/galerie`);
            if (!res.ok) throw new Error('Erreur lors du chargement de la galerie');
            const images = await res.json();
            const galleryDiv = document.querySelector('.gallery');
            images.forEach(img => {
                const item = document.createElement('div');
                item.className = 'gallery-item';
                const image = document.createElement('img');
                image.src = `${API_URL}${img.image}`;
                image.alt = img.titre || 'Image galerie';
                item.appendChild(image);
                if (img.titre) {
                    const caption = document.createElement('div');
                    caption.className = 'gallery-caption';
                    caption.textContent = img.titre;
                    item.appendChild(caption);
                }
                galleryDiv.appendChild(item);
            });
        } catch (e) {
            console.error(e);
        }
    }
});
