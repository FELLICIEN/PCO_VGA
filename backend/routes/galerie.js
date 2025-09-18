const createCrudRouter = require('./crudFactory');

// La factory s'occupe de créer toutes les routes CRUD pour la galerie.
module.exports = createCrudRouter({
    tableName: 'galerie',
    singleName: 'Image de la galerie',
    columns: ['titre', 'description'],
    orderBy: 'date_ajout DESC'
});
