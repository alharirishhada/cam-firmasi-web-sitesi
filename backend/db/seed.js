const fs = require('fs');
const path = require('path');
const pool = require('../db');

// Read the data exported from the frontend
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed-data.json'), 'utf8'));

// JSONB columns: convert objects to a JSON string before sending
const j = (value) => JSON.stringify(value ?? {});

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN'); // Transaction: everything succeeds together or is rolled back together

    // Empty the tables first so the script can be re-run any time
    await client.query(`TRUNCATE products, accessories, categories, services, projects,
      quotes, messages, faqs, site_content, site_settings CASCADE`);

    // ---- Categories (must come before products because of the foreign key) ----
    for (const c of data.categories) {
      await client.query(
        `INSERT INTO categories (slug, kind, name, description, image, sort_order, visible, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [c.slug, c.kind, j(c.name), j(c.description), c.image, c.order, c.visible, c.createdAt, c.updatedAt]
      );
    }

    // ---- Products ----
    for (const p of data.products) {
      await client.query(
        `INSERT INTO products (slug, sku, category, name, summary, description, images, specs, finishes,
           thicknesses, colors, applications, customizations, featured, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
        [p.slug, p.sku, p.category, j(p.name), j(p.summary), j(p.description), p.images, j(p.specs),
         p.finishes, p.thicknesses, p.colors, p.applications, p.customizations, p.featured, p.status,
         p.createdAt, p.updatedAt]
      );
    }

    // ---- Accessories ----
    for (const a of data.accessories) {
      await client.query(
        `INSERT INTO accessories (slug, sku, category, name, summary, description, images, specs, finishes,
           materials, glass_thicknesses, featured, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [a.slug, a.sku, a.category, j(a.name), j(a.summary), j(a.description), a.images, j(a.specs),
         a.finishes, a.materials, a.glassThicknesses, a.featured, a.status, a.createdAt, a.updatedAt]
      );
    }

    // ---- Services ----
    for (const s of data.services) {
      await client.query(
        `INSERT INTO services (slug, icon, name, summary, description, capabilities, image, sort_order, status,
           created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [s.slug, s.icon, j(s.name), j(s.summary), j(s.description), j(s.capabilities), s.image, s.order,
         s.status, s.createdAt, s.updatedAt]
      );
    }

    // ---- Projects ----
    for (const p of data.projects) {
      await client.query(
        `INSERT INTO projects (slug, title, category, location, year, client, area, summary, description,
           materials, products, cover, gallery, featured, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
        [p.slug, j(p.title), p.category, j(p.location), p.year, p.client, p.area, j(p.summary),
         j(p.description), j(p.materials), p.products, p.cover, p.gallery, p.featured, p.status,
         p.createdAt, p.updatedAt]
      );
    }

    // ---- FAQs ----
    for (const [i, f] of data.faqs.entries()) {
      await client.query(
        `INSERT INTO faqs (grp, question, answer, sort_order) VALUES ($1, $2, $3, $4)`,
        [f.group, j(f.question), j(f.answer), i]
      );
    }

    // ---- Quote requests ----
    for (const q of data.quotes) {
      await client.query(
        `INSERT INTO quotes (reference, status, data, internal_note, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [q.reference, q.status, j(q.data), q.internalNote, q.createdAt, q.updatedAt]
      );
    }

    // ---- Messages ----
    for (const m of data.messages) {
      await client.query(
        `INSERT INTO messages (name, email, phone, subject, message, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [m.name, m.email, m.phone, m.subject, m.message, m.status, m.createdAt, m.updatedAt]
      );
    }

    // ---- Site content (single row) ----
    const c = data.content;
    await client.query(
      `INSERT INTO site_content (hero_title, hero_intro, about_intro, announcement, show_announcement)
       VALUES ($1, $2, $3, $4, $5)`,
      [j(c.heroTitle), j(c.heroIntro), j(c.aboutIntro), j(c.announcement), c.showAnnouncement]
    );

    // ---- Settings (single row) ----
    const s = data.settings;
    await client.query(
      `INSERT INTO site_settings (company_name, legal_name, email, phone, whatsapp, address, hours, map_url,
         social, default_language, quote_notification_email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [s.companyName, s.legalName, s.email, s.phone, s.whatsapp, j(s.address), j(s.hours), s.mapUrl,
       j(s.social), s.defaultLanguage, s.quoteNotificationEmail]
    );

    await client.query('COMMIT'); // save everything
    console.log('Database seeded ✅');
    for (const [key, value] of Object.entries(data)) {
      console.log(`  ${key}: ${Array.isArray(value) ? value.length : 1}`);
    }
  } catch (err) {
    await client.query('ROLLBACK'); // an error occurred, so nothing is saved
    console.error('Error ❌', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();