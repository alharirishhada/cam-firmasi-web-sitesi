const createCrudRouter = require('./crud');

module.exports = createCrudRouter({
  table: 'services',
  orderBy: 'sort_order, created_at',
  publicFilter: "status = 'published'", // visitors never see drafts
  fields: {
    slug:         { column: 'slug' },
    icon:         { column: 'icon' },
    name:         { column: 'name', json: true },
    summary:      { column: 'summary', json: true },
    description:  { column: 'description', json: true },
    capabilities: { column: 'capabilities', json: true },
    image:        { column: 'image' },
    order:        { column: 'sort_order' },
    status:       { column: 'status' },
  },
});
