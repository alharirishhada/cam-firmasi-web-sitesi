const createSingletonRouter = require('./singleton');

// Links shown to visitors must be real web addresses: this refuses values like
// "javascript:..." that would run code when a visitor clicks the link
const isWebUrl = (value) => value === '' || /^https?:\/\/[^\s]+$/i.test(value);

function validate(body) {
  const errors = {};
  if (body.mapUrl !== undefined && !isWebUrl(body.mapUrl)) errors.mapUrl = 'url';
  if (body.social !== undefined) {
    if (typeof body.social !== 'object' || body.social === null) errors.social = 'invalid';
    else for (const [network, url] of Object.entries(body.social)) {
      if (typeof url !== 'string' || !isWebUrl(url)) errors[`social.${network}`] = 'url';
    }
  }
  return errors;
}

// Company details shown across the site (footer, contact page...)
module.exports = createSingletonRouter({
  table: 'site_settings',
  validate,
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
