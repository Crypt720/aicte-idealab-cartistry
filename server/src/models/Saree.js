import mongoose from 'mongoose';

const sareeSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    designerCollection: { type: String, required: true, index: true },
    fabric: { type: String, required: true, index: true },
    occasion: { type: String, required: true, index: true },
    region: { type: String, required: true, index: true },
    colour: { type: String, required: true, index: true },
    colourHex: { type: String, required: true },
    borderHex: { type: String, default: '#B99A69' },
    price: { type: Number, required: true },
    availability: {
      type: String,
      enum: ['In Atelier', 'Made to Order (10 Days)', 'Limited Loom'],
      default: 'In Atelier',
    },
    weaveHours: { type: Number, default: 72 },
    images: {
      primary: { type: String, required: true },
      detail: { type: String, required: true },
      gallery: [{ type: String }],
    },
    craftsmanship: {
      summary: { type: String, required: true },
      loomNote: { type: String, required: true },
      lengthMeters: { type: String, default: '5.5m Saree + 0.9m Unstitched Blouse' },
      care: { type: String, default: 'Dry clean only. Store wrapped in unbleached muslin.' },
    },
    blouseRecommendation: {
      style: { type: String, required: true },
      fabric: { type: String, required: true },
      notes: { type: String, required: true },
    },
    customizerPreset: {
      fabricId: { type: String },
      colourId: { type: String },
      borderId: { type: String },
      workId: { type: String },
      palluId: { type: String },
      blouseId: { type: String },
    },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Saree = mongoose.models.Saree || mongoose.model('Saree', sareeSchema);
