import mongoose from 'mongoose';

const { Schema } = mongoose;
const text = (max, required = true) => ({ type: String, trim: true, maxlength: max, required });
const email = { ...text(160), lowercase: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'] };

export const Message = mongoose.model(
  'Message',
  new Schema(
    {
      name: text(100),
      email,
      phone: text(40, false),
      service: text(60, false),
      message: text(4000),
    },
    { timestamps: true },
  ),
);

export const Application = mongoose.model(
  'Application',
  new Schema(
    {
      name: text(100),
      email,
      phone: text(40),
      role: text(80),
      portfolio: { ...text(300, false), match: [/^(https?:\/\/.+)?$/i, 'Portfolio link must start with http:// or https://'] },
      note: text(2000, false),
      resume: {
        fileId: { type: Schema.Types.ObjectId, required: true },
        filename: { type: String, required: true },
        contentType: { type: String, required: true },
        size: Number,
      },
    },
    { timestamps: true },
  ),
);
