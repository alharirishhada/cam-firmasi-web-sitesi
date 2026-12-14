const createCrudRouter = require('./crud');

module.exports = createCrudRouter({
  table: 'projects',
  orderBy: 'year DESC, created_at DESC',
  publicFilter: "status = 'published'", // visitors never see drafts
  fields: {
    slug:        { column: 'slug' },
    title:       { column: 'title', json: true },
    category:    { column: 'category' },
    location:    { column: 'location', json: true },
    year:        { column: 'year' },
    client:      { column: 'client' },
    area:        { column: 'area' },
    summary:     { column: 'summary', json: true },
    description: { column: 'description', json: true },
    materials:   { column: 'materials', json: true },
    products:    { column: 'products' },   // slugs of products used in the project
    cover:       { column: 'cover' },
    gallery:     { column: 'gallery' },
    featured:    { column: 'featured' },
    status:      { column: 'status' },
  },
});
