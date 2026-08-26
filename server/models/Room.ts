import mongoose, { Schema, Document } from 'mongoose';

export type RoomStatus = 'Available' | 'Reserved' | 'Occupied' | 'Cleaning' | 'Maintenance' | 'Vacant';

export interface IRoom extends Document {
  roomNumber: string;
  roomType: mongoose.Types.ObjectId;
  floor: number;
  capacity: number;
  pricePerNight: number;
  description?: string;
  amenities: string[];
  images: string[];
  status: RoomStatus;
  isClean: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema: Schema = new Schema(
  {
    roomNumber: { type: String, required: true, unique: true, index: true },
    roomType: { type: Schema.Types.ObjectId, ref: 'RoomType', required: true },
    floor: { type: Number, required: true },
    capacity: { type: Number, required: true },
    pricePerNight: { type: Number, required: true },
    description: { type: String },
    amenities: [{ type: String }],
    images: [{ type: String }],
    status: {
      type: String,
      enum: ['Available', 'Reserved', 'Occupied', 'Cleaning', 'Maintenance', 'Vacant'],
      default: 'Available',
      index: true,
    },
    isClean: { type: Boolean, default: true },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Room = mongoose.model<IRoom>('Room', RoomSchema);
