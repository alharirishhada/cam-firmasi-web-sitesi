// Converts between database rows (snake_case) and API objects (camelCase, as the frontend expects).
//
// fields: { apiName: { column, json, readOnly, private } }. It also works as a whitelist:
//   properties not listed here are ignored, so clients cannot set id or created_at.
//   readOnly - returned to the client but never written through the API
//   private  - only returned to a logged-in admin (e.g. internal email addresses)
function createMapper(fields, extra = {}) {
  // Database row -> API object. isAdmin decides whether private fields are included.
  function toApi(row, isAdmin = true) {
    const item = { id: String(row.id), ...extra };
    for (const [key, def] of Object.entries(fields)) {
      if (def.private && !isAdmin) continue;
      item[key] = row[def.column];
    }
    item.createdAt = row.created_at;
    item.updatedAt = row.updated_at;
    return item;
  }

  // Request body -> columns + values (only known, writable fields that were actually sent)
  function fromApi(body) {
    const columns = [];
    const values = [];
    for (const [key, def] of Object.entries(fields)) {
      if (def.readOnly || body[key] === undefined) continue;
      columns.push(def.column);
      // JSONB columns need a JSON string; otherwise pg would send JS arrays as Postgres arrays
      values.push(def.json ? JSON.stringify(body[key]) : body[key]);
    }
    return { columns, values };
  }

  return { toApi, fromApi };
}

module.exports = createMapper;
