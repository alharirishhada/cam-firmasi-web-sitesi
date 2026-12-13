const createCrudRouter = require('./crud');

module.exports = createCrudRouter({
  table: 'accessories',
  extra: { kind: 'accessory' },
  publicFilter: "status = 'published'", // visitors never see drafts
  fields: {
    slug:             { column: 'slug' },
    sku:              { column: 'sku' },
    category:         { column: 'category' },
    name:             { column: 'name', json: true },
    summary:          { column: 'summary', json: true },
    description:      { column: 'description', json: true },
    images:           { column: 'images' },
    specs:            { column: 'specs', json: true },
    finishes:         { column: 'finishes' },
    materials:        { column: 'materials' },
    glassThicknesses: { column: 'glass_thicknesses' },
    featured:         { column: 'featured' },
    status:           { column: 'status' },
  },
});