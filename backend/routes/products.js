const createCrudRouter = require('./crud');

module.exports = createCrudRouter({
  table: 'products',
  extra: { kind: 'product' },
  publicFilter: "status = 'published'", // visitors never see drafts
  fields: {
    slug:           { column: 'slug' },
    sku:            { column: 'sku' },
    category:       { column: 'category' },
    name:           { column: 'name', json: true },
    summary:        { column: 'summary', json: true },
    description:    { column: 'description', json: true },
    images:         { column: 'images' },
    specs:          { column: 'specs', json: true },
    finishes:       { column: 'finishes' },
    thicknesses:    { column: 'thicknesses' },
    colors:         { column: 'colors' },
    applications:   { column: 'applications' },
    customizations: { column: 'customizations' },
    featured:       { column: 'featured' },
    status:         { column: 'status' },
  },
});