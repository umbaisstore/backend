import express from 'express';
import Offer from '../models/Offer.js';

const router = express.Router();

// GET active home offers: GET /api/offer
router.get('/', async (req, res) => {
  try {
    const allOffers = await Offer.find({ active: true }).sort({ createdAt: -1 });
    const now = Date.now();
    const expiredIds = [];
    const activeOffers = [];

    for (const offer of allOffers) {
      if (offer.endsAt && now > new Date(offer.endsAt).getTime()) {
        expiredIds.push(offer._id);
      } else {
        activeOffers.push(offer);
      }
    }

    if (expiredIds.length > 0) {
      await Offer.deleteMany({ _id: { $in: expiredIds } });
    }

    res.json({ success: true, offer: activeOffers[0] || null, offers: activeOffers });
  } catch (err) {
    console.error('[Get Offer Error]:', err);
    res.status(500).json({ error: 'Failed to fetch offers' });
  }
});

// POST create a new home offer: POST /api/offer
router.post('/', async (req, res) => {
  try {
    const { title, discountPercent, offerPrice, offerImage, days, endsAt, productId, productName } = req.body;
    const validDays = Math.max(1, Number(days) || 1);
    const computedEndsAt = endsAt ? new Date(endsAt) : new Date(Date.now() + validDays * 86400000);

    const offer = await Offer.create({
      key: 'home_offer',
      active: true,
      title: title?.trim() || 'Limited Time Offer',
      discountPercent: Math.min(90, Math.max(1, Number(discountPercent) || 10)),
      offerPrice: offerPrice ? Number(offerPrice) : null,
      offerImage: offerImage?.trim() || '',
      productId: productId?.trim() || '',
      productName: productName?.trim() || '',
      days: validDays,
      endsAt: computedEndsAt
    });

    const offers = await Offer.find({ active: true }).sort({ createdAt: -1 });
    res.json({ success: true, offer, offers });
  } catch (err) {
    console.error('[Save Offer Error]:', err);
    res.status(500).json({ error: 'Failed to save offer' });
  }
});

// DELETE specific offer by ID: DELETE /api/offer/:id
router.delete('/:id', async (req, res) => {
  try {
    await Offer.findByIdAndDelete(req.params.id);
    const offers = await Offer.find({ active: true }).sort({ createdAt: -1 });
    res.json({ success: true, message: 'Offer deleted', offers });
  } catch (err) {
    console.error('[Delete Offer Error]:', err);
    res.status(500).json({ error: 'Failed to delete offer' });
  }
});

// DELETE all home offers: DELETE /api/offer
router.delete('/', async (req, res) => {
  try {
    await Offer.deleteMany({});
    res.json({ success: true, message: 'All offers cleared', offers: [] });
  } catch (err) {
    console.error('[Delete Offer Error]:', err);
    res.status(500).json({ error: 'Failed to clear offers' });
  }
});

export default router;
