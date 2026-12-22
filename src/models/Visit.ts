import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const visitSchema = new Schema(
  {
    visitorHash: {
      type: String,
      required: true,
      index: true,
    },
    ipMasked: {
      type: String,
      default: 'Unknown',
      trim: true,
      maxlength: 64,
    },
    country: {
      type: String,
      default: 'Unknown',
      trim: true,
      maxlength: 100,
      index: true,
    },
    countryCode: {
      type: String,
      default: '',
      trim: true,
      maxlength: 8,
    },
    city: {
      type: String,
      default: 'Unknown',
      trim: true,
      maxlength: 120,
    },
    region: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    deviceType: {
      type: String,
      enum: ['Desktop', 'Mobile', 'Tablet', 'Bot', 'Unknown'],
      default: 'Unknown',
      index: true,
    },
    browser: {
      type: String,
      default: 'Unknown',
      trim: true,
      maxlength: 80,
    },
    os: {
      type: String,
      default: 'Unknown',
      trim: true,
      maxlength: 80,
    },
    path: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
      index: true,
    },
    referrer: {
      type: String,
      default: 'Direct',
      trim: true,
      maxlength: 300,
    },
    screen: {
      type: String,
      default: '',
      trim: true,
      maxlength: 40,
    },
    userAgent: {
      type: String,
      default: '',
      trim: true,
      maxlength: 350,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

visitSchema.index({ createdAt: -1 });
visitSchema.index({ country: 1, createdAt: -1 });
visitSchema.index({ deviceType: 1, createdAt: -1 });

export type VisitDocument = InferSchemaType<typeof visitSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Visit: Model<VisitDocument> =
  (mongoose.models.Visit as Model<VisitDocument>) ||
  mongoose.model<VisitDocument>('Visit', visitSchema);
