import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoiceLineItem {
  description: string;
  amount: number;
  type: 'room' | 'service' | 'tax' | 'discount' | 'fee';
}

export interface IInvoice extends Document {
  invoiceNumber: string;
  reservation: mongoose.Types.ObjectId;
  guest: mongoose.Types.ObjectId;
  room: mongoose.Types.ObjectId;
  issueDate: Date;
  dueDate: Date;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfNights: number;
  roomCharges: number;
  servicesTotal: number;
  taxAmount: number;
  discountAmount: number;
  subtotal: number;
  finalTotal: number;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: 'Pending' | 'Paid' | 'Partially Paid' | 'Cancelled';
  lineItems: IInvoiceLineItem[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema: Schema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation', required: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    room: { type: Schema.Types.ObjectId, ref: 'Room', required: true },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    numberOfNights: { type: Number, required: true },
    roomCharges: { type: Number, required: true },
    servicesTotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
    finalTotal: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    balanceDue: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Partially Paid', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    lineItems: [
      {
        description: String,
        amount: Number,
        type: { type: String, enum: ['room', 'service', 'tax', 'discount', 'fee'] },
      },
    ],
    notes: { type: String },
  },
  { timestamps: true }
);

export const Invoice = mongoose.model<IInvoice>('Invoice', InvoiceSchema);
