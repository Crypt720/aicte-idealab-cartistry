import { Router } from 'express';
import { isMongoConnected } from '../config/db.js';
import { Saree } from '../models/Saree.js';
import { SEED_SAREES } from '../data/seedSarees.js';

const router = Router();

function applyLocalFilters(items, query) {
  let result = [...items];
  const { fabric, occasion, region, colour, collection, search, sort, featured } = query;

  if (featured === 'true') {
    result = result.filter((s) => s.featured);
  }
  if (fabric && fabric !== 'All') {
    result = result.filter((s) => s.fabric === fabric);
  }
  if (occasion && occasion !== 'All') {
    result = result.filter((s) => s.occasion === occasion);
  }
  if (region && region !== 'All') {
    result = result.filter((s) => s.region === region);
  }
  if (colour && colour !== 'All') {
    result = result.filter((s) => s.colour === colour);
  }
  if (collection && collection !== 'All') {
    result = result.filter((s) => s.designerCollection === collection);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.fabric.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q) ||
        s.designerCollection.toLowerCase().includes(q)
    );
  }

  if (sort === 'price-asc') {
    result.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    result.sort((a, b) => b.price - a.price);
  } else if (sort === 'craft-hours') {
    result.sort((a, b) => (b.weaveHours || 0) - (a.weaveHours || 0));
  } else {
    // Editorial featured order first
    result.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  return result;
}

router.get('/meta/filters', async (_req, res, next) => {
  try {
    const source = isMongoConnected() ? await Saree.find().lean() : SEED_SAREES;
    const unique = (key) => [...new Set(source.map((s) => s[key]).filter(Boolean))];
    res.json({
      fabrics: unique('fabric'),
      occasions: unique('occasion'),
      regions: unique('region'),
      colours: unique('colour'),
      collections: unique('designerCollection'),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    if (isMongoConnected()) {
      const { fabric, occasion, region, colour, collection, search, sort, featured } = req.query;
      const filter = {};
      if (featured === 'true') filter.featured = true;
      if (fabric && fabric !== 'All') filter.fabric = fabric;
      if (occasion && occasion !== 'All') filter.occasion = occasion;
      if (region && region !== 'All') filter.region = region;
      if (colour && colour !== 'All') filter.colour = colour;
      if (collection && collection !== 'All') filter.designerCollection = collection;
      if (search && search.trim()) {
        const regex = new RegExp(search.trim(), 'i');
        filter.$or = [
          { title: regex },
          { subtitle: regex },
          { fabric: regex },
          { region: regex },
          { designerCollection: regex },
        ];
      }

      let sortObj = { featured: -1, createdAt: -1 };
      if (sort === 'price-asc') sortObj = { price: 1 };
      if (sort === 'price-desc') sortObj = { price: -1 };
      if (sort === 'craft-hours') sortObj = { weaveHours: -1 };

      const items = await Saree.find(filter).sort(sortObj).lean();
      return res.json({ items, total: items.length, source: 'mongodb' });
    }

    const items = applyLocalFilters(SEED_SAREES, req.query);
    return res.json({ items, total: items.length, source: 'fallback' });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const item = isMongoConnected()
      ? await Saree.findOne({ slug }).lean()
      : SEED_SAREES.find((s) => s.slug === slug);

    if (!item) {
      return res.status(404).json({ message: 'Saree not found' });
    }
    return res.json(item);
  } catch (err) {
    next(err);
  }
});

export default router;
