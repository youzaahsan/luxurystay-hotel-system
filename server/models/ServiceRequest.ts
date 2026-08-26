import mongoose, { Schema, Document } from 'mongoose';

export type ServiceRequestStatus = 'Requested' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled';

export interface IServiceRequest extends Document {
  guest: mongoose.Types.ObjectId;
  room: mongoose.Types.ObjectId;
  reservation?: mongoose.Types.ObjectId;
  service: mongoose.Types.ObjectId;
  quantity: number;
  price: number;
  totalPrice: number;
  date: Date;
  notes?: string;
  status: ServiceRequestStatus;
  handledBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceRequestSchema: Schema = new Schema(
  {
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    room: { type: Schema.Types.ObjectId, ref: 'Room', required: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation' },
    service: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    quantity: { type: Number, required: true, default: 1 },
    price: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    notes: { type: String },
    status: {
      type: String,
      enum: ['Requested', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Requested',
      index: true,
    },
    handledBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const ServiceRequest = mongoose.model<IServiceRequest>('ServiceRequest', ServiceRequestSchema);
