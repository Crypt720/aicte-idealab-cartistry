import { Router } from 'express';
import { isMongoConnected } from '../config/db.js';
import { Enquiry } from '../models/Enquiry.js';

const router = Router();
const inMemoryEnquiries = [];

router.get('/', async (_req, res, next) => {
  try {
    if (isMongoConnected()) {
      const enquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(50).lean();
      return res.json({ items: enquiries, source: 'mongodb' });
    }
    return res.json({ items: inMemoryEnquiries, source: 'fallback' });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { customer, items, totalEstimatedPrice } = req.body;
    if (!customer?.name || !customer?.phone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: 'Customer name, phone, and at least one saree specification are required.',
      });
    }

    const referenceCode = `CRT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const payload = {
      referenceCode,
      customer,
      items,
      totalEstimatedPrice: Number(totalEstimatedPrice) || 0,
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    if (isMongoConnected()) {
      const created = await Enquiry.create(payload);
      return res.status(201).json({ enquiry: created, source: 'mongodb' });
    }

    inMemoryEnquiries.unshift(payload);
    return res.status(201).json({ enquiry: payload, source: 'fallback' });
  } catch (err) {
    next(err);
  }
});

export default router;
