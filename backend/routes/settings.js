const createSingletonRouter = require('./singleton');

// Company details shown across the site (footer, contact page...)
module.exports = createSingletonRouter({
  table: 'site_settings',
  fields: {
    companyName:            { column: 'company_name' },
    legalName:              { column: 'legal_name' },
    email:                  { column: 'email' },
    phone:                  { column: 'phone' },
    whatsapp:               { column: 'whatsapp' },
    address:                { column: 'address', json: true },
    hours:                  { column: 'hours', json: true },
    mapUrl:                 { column: 'map_url' },
    social:                 { column: 'social', json: true },
    defaultLanguage:        { column: 'default_language' },
    // Internal address that receives new quote alerts: visitors do not need to see it
    quoteNotificationEmail: { column: 'quote_notification_email', private: true },
  },
});
