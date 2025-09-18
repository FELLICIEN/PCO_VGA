const createCrudRouter = require('./crudFactory');

// La factory s'occupe de créer toutes les routes CRUD pour les articles de blog.
module.exports = createCrudRouter({
    tableName: 'blogs',
    singleName: 'Article',
    columns: ['titre', 'contenu'],
    orderBy: 'date_publication DESC'
});
