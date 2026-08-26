import mongoose, { Schema, Document } from 'mongoose';

export type RoomTypeName = 'Standard' | 'Deluxe' | 'Executive' | 'Suite' | 'Presidential Suite';

export interface IRoomType extends Document {
  name: RoomTypeName;
  basePrice: number;
  capacity: number;
  description: string;
  amenities: string[];
  images: string[];
  sizeSqFt: number;
  bedType: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RoomTypeSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ['Standard', 'Deluxe', 'Executive', 'Suite', 'Presidential Suite'],
      index: true,
    },
    basePrice: { type: Number, required: true },
    capacity: { type: Number, required: true },
    description: { type: String, required: true },
    amenities: [{ type: String }],
    images: [{ type: String }],
    sizeSqFt: { type: Number, default: 400 },
    bedType: { type: String, default: 'King Size' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const RoomType = mongoose.model<IRoomType>('RoomType', RoomTypeSchema);
