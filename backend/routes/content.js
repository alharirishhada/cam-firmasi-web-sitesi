const createSingletonRouter = require('./singleton');

// Editable website texts (home hero, about intro, announcement bar)
module.exports = createSingletonRouter({
  table: 'site_content',
  fields: {
    heroTitle:        { column: 'hero_title', json: true },
    heroIntro:        { column: 'hero_intro', json: true },
    aboutIntro:       { column: 'about_intro', json: true },
    announcement:     { column: 'announcement', json: true },
    showAnnouncement: { column: 'show_announcement' },
  },
});
