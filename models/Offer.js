import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'home_offer'
    },
    productId: {
      type: String,
      default: ''
    },
    productName: {
      type: String,
      default: ''
    },
    active: {
      type: Boolean,
      default: true
    },
    title: {
      type: String,
      default: 'Limited Time Offer'
    },
    discountPercent: {
      type: Number,
      default: 10
    },
    offerPrice: {
      type: Number,
      default: null
    },
    offerImage: {
      type: String,
      default: ''
    },
    days: {
      type: Number,
      default: 1
    },
    endsAt: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

const Offer = mongoose.model('Offer', offerSchema);
export default Offer;
