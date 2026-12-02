const { illustration } = require('./art');
const mobileapi = require('./mobileapi');

const legacy = p => ({
  id: p.code ?? 0, category: p.category.slug, brand: p.brand, name: p.name, color: p.color,
  specs: p.specs || {}, images: p.images || [], apiName: p.apiName, mobileApiId: p.mobileApiId,
});

function toListItem(p) {
  return {
    id: p.id, category: { slug: p.category.slug, name: p.category.name, shortName: p.category.shortName || p.category.name }, brand: p.brand, name: p.name,
    price: p.price, oldPrice: p.oldPrice, discount: p.discount, featured: p.featured, stock: p.stock,
    image: p.images?.[0] || illustration(legacy(p), 0),
  };
}

async function toDetail(p, { live = true } = {}) {
  const lp = legacy(p);
  const { data, status } = live ? await mobileapi.lookup(lp) : { status: 'preview' };
  const apiSpecs = data && Object.keys(data.specs).length ? data.specs : null;
  const apiImages = data?.images.length ? data.images : null;
  const main = Object.values(p.specs || {}).slice(0, 3).join(', ');
  const label = p.category.name.toLowerCase();
  return {
    id: p.id, category: { slug: p.category.slug, name: p.category.name, shortName: p.category.shortName || p.category.name }, brand: p.brand, name: p.name,
    price: p.price, oldPrice: p.oldPrice, discount: p.discount, stock: p.stock, featured: p.featured,
    specs: apiSpecs || p.specs || {},
    images: apiImages || (p.images.length ? p.images : [0, 1, 2].map(v => illustration(lp, v))),
    description: p.description || `${p.name} là mẫu ${label} của ${p.brand}.${apiSpecs ? '' : ` Cấu hình chính: ${main}.`}`,
    source: { status, specs: apiSpecs ? 'mobileapi' : 'local', images: apiImages ? 'mobileapi' : p.images.length ? 'local' : 'illustration' },
  };
}

module.exports = { toListItem, toDetail };
