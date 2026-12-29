import express from 'express';
import Offer from '../models/Offer.js';

const router = express.Router();

// GET active home offer: GET /api/offer
router.get('/', async (req, res) => {
  try {
    const offer = await Offer.findOne({ key: 'home_offer' });
    if (!offer || !offer.active) {
      return res.json({ success: true, offer: null });
    }
    if (offer.endsAt && Date.now() > new Date(offer.endsAt).getTime()) {
      await Offer.deleteOne({ key: 'home_offer' });
      return res.json({ success: true, offer: null });
    }
    res.json({ success: true, offer });
  } catch (err) {
    console.error('[Get Offer Error]:', err);
    res.status(500).json({ error: 'Failed to fetch offer' });
  }
});

// POST/Update home offer: POST /api/offer
router.post('/', async (req, res) => {
  try {
    const { title, discountPercent, offerPrice, offerImage, days, endsAt } = req.body;
    const validDays = Math.max(1, Number(days) || 1);
    const computedEndsAt = endsAt ? new Date(endsAt) : new Date(Date.now() + validDays * 86400000);

    const offer = await Offer.findOneAndUpdate(
      { key: 'home_offer' },
      {
        key: 'home_offer',
        active: true,
        title: title?.trim() || 'Limited Time Offer',
        discountPercent: Math.min(90, Math.max(1, Number(discountPercent) || 10)),
        offerPrice: offerPrice ? Number(offerPrice) : null,
        offerImage: offerImage?.trim() || '',
        days: validDays,
        endsAt: computedEndsAt
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ success: true, offer });
  } catch (err) {
    console.error('[Save Offer Error]:', err);
    res.status(500).json({ error: 'Failed to save offer' });
  }
});

// DELETE home offer: DELETE /api/offer
router.delete('/', async (req, res) => {
  try {
    await Offer.deleteOne({ key: 'home_offer' });
    res.json({ success: true, message: 'Offer cleared' });
  } catch (err) {
    console.error('[Delete Offer Error]:', err);
    res.status(500).json({ error: 'Failed to clear offer' });
  }
});

export default router;
