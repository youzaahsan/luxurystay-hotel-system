import mongoose, { Schema, Document } from 'mongoose';

export interface IGuest extends Document {
  user?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  address?: string;
  country?: string;
  identificationType?: 'Passport' | 'National ID' | 'Drivers License';
  identificationNumber?: string;
  preferences?: string[];
  profileImage?: string;
  vipStatus?: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const GuestSchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    phone: { type: String, required: true },
    address: { type: String },
    country: { type: String, default: 'United States' },
    identificationType: {
      type: String,
      enum: ['Passport', 'National ID', 'Drivers License'],
      default: 'Passport',
    },
    identificationNumber: { type: String },
    preferences: [{ type: String }],
    profileImage: { type: String, default: '' },
    vipStatus: { type: Boolean, default: false },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Guest = mongoose.model<IGuest>('Guest', GuestSchema);
