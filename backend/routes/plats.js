const createCrudRouter = require('./crudFactory');

// La factory s'occupe de créer toutes les routes CRUD pour les plats.
module.exports = createCrudRouter({
    tableName: 'plats',
    singleName: 'Plat',
    columns: ['nom', 'description', 'prix', 'categorie']
});
