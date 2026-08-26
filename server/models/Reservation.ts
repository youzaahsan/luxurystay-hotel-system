import mongoose, { Schema, Document } from 'mongoose';

export type ReservationStatus = 'Pending' | 'Confirmed' | 'Checked-in' | 'Checked-out' | 'Cancelled' | 'No-show';
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded' | 'Partially Paid';

export interface IReservationServiceItem {
  service: mongoose.Types.ObjectId;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface IReservation extends Document {
  reservationId: string;
  guest: mongoose.Types.ObjectId;
  room: mongoose.Types.ObjectId;
  roomType: mongoose.Types.ObjectId;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  numberOfNights: number;
  roomRate: number;
  roomCharges: number;
  services: IReservationServiceItem[];
  servicesTotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  status: ReservationStatus;
  specialRequests?: string;
  actualCheckInTime?: Date;
  actualCheckOutTime?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema: Schema = new Schema(
  {
    reservationId: { type: String, required: true, unique: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    room: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    roomType: { type: Schema.Types.ObjectId, ref: 'RoomType', required: true },
    checkInDate: { type: Date, required: true, index: true },
    checkOutDate: { type: Date, required: true, index: true },
    numberOfGuests: { type: Number, required: true, default: 1 },
    numberOfNights: { type: Number, required: true },
    roomRate: { type: Number, required: true },
    roomCharges: { type: Number, required: true },
    services: [
      {
        service: { type: Schema.Types.ObjectId, ref: 'Service' },
        name: String,
        price: Number,
        quantity: { type: Number, default: 1 },
        subtotal: Number,
      },
    ],
    servicesTotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded', 'Partially Paid'],
      default: 'Pending',
      index: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Checked-in', 'Checked-out', 'Cancelled', 'No-show'],
      default: 'Pending',
      index: true,
    },
    specialRequests: { type: String },
    actualCheckInTime: { type: Date },
    actualCheckOutTime: { type: Date },
    notes: { type: String },
  },
  { timestamps: true }
);

// Compound index for availability checking
ReservationSchema.index({ room: 1, checkInDate: 1, checkOutDate: 1, status: 1 });

export const Reservation = mongoose.model<IReservation>('Reservation', ReservationSchema);
