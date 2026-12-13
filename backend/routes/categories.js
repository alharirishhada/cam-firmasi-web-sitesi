const createCrudRouter = require('./crud');

module.exports = createCrudRouter({
  table: 'categories',
  orderBy: 'sort_order, created_at',
  publicFilter: 'visible = true', // visitors never see hidden categories
  fields: {
    slug:        { column: 'slug' },
    kind:        { column: 'kind' },
    name:        { column: 'name', json: true },
    description: { column: 'description', json: true },
    image:       { column: 'image' },
    order:       { column: 'sort_order' },
    visible:     { column: 'visible' },
  },
});