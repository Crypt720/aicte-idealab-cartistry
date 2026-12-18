import mongoose from 'mongoose';

const enquiryItemSchema = new mongoose.Schema(
  {
    sareeSlug: { type: String },
    title: { type: String, required: true },
    isCustomized: { type: Boolean, default: false },
    specifications: {
      fabric: String,
      colour: String,
      colourHex: String,
      border: String,
      work: String,
      pallu: String,
      blouse: String,
    },
    estimatedPrice: { type: Number, required: true },
    notes: { type: String },
  },
  { _id: false }
);

const enquirySchema = new mongoose.Schema(
  {
    referenceCode: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, trim: true },
      city: { type: String, trim: true },
      preferredContact: {
        type: String,
        enum: ['WhatsApp', 'Phone Call', 'Email', 'Atelier Visit'],
        default: 'WhatsApp',
      },
      occasionDate: { type: String },
      message: { type: String, trim: true },
    },
    items: { type: [enquiryItemSchema], required: true },
    totalEstimatedPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['New', 'Reviewed by Shopkeeper', 'Quoted'],
      default: 'New',
    },
  },
  { timestamps: true }
);

export const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);
