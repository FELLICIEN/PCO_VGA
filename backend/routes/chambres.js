const createCrudRouter = require('./crudFactory');

// La factory s'occupe de créer toutes les routes CRUD pour les chambres.
module.exports = createCrudRouter({
    tableName: 'chambres',
    singleName: 'Chambre',
    columns: ['nom', 'description', 'prix']
});
