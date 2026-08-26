import mongoose, { Schema, Document } from 'mongoose';

export type PaymentMethod = 'Cash' | 'Card' | 'Bank Transfer';

export interface IPayment extends Document {
  paymentId: string;
  reservation: mongoose.Types.ObjectId;
  guest: mongoose.Types.ObjectId;
  invoice?: mongoose.Types.ObjectId;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: Date;
  status: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  transactionReference: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema = new Schema(
  {
    paymentId: { type: String, required: true, unique: true, index: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation', required: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    invoice: { type: Schema.Types.ObjectId, ref: 'Invoice' },
    amount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Card', 'Bank Transfer'],
      default: 'Card',
    },
    paymentDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Paid',
      index: true,
    },
    transactionReference: { type: String, required: true },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);
