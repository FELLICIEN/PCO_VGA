const createCrudRouter = require('./crudFactory');

// La factory s'occupe de créer toutes les routes CRUD pour les boissons.
module.exports = createCrudRouter({
    tableName: 'boissons',
    singleName: 'Boisson',
    columns: ['nom', 'description', 'prix', 'type']
});
