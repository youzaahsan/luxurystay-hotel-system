import mongoose, { Schema, Document } from 'mongoose';

export interface ISystemSetting extends Document {
  hotelName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currencySymbol: string;
  currencyCode: string;
  taxPercentage: number;
  checkInTime: string;
  checkOutTime: string;
  bookingPolicy: string;
  cancellationPolicy: string;
  updatedAt: Date;
}

const SystemSettingSchema: Schema = new Schema(
  {
    hotelName: { type: String, default: 'LuxuryStay Hospitality' },
    contactEmail: { type: String, default: 'concierge@luxurystay.com' },
    contactPhone: { type: String, default: '+1 (800) 555-LUXURY' },
    address: { type: String, default: '777 Grand Avenue, Beverly Hills, CA 90210' },
    currencySymbol: { type: String, default: '$' },
    currencyCode: { type: String, default: 'USD' },
    taxPercentage: { type: Number, default: 12 },
    checkInTime: { type: String, default: '15:00' },
    checkOutTime: { type: String, default: '11:00' },
    bookingPolicy: { type: String, default: 'Credit card required at booking. Full payment collected at check-out.' },
    cancellationPolicy: { type: String, default: 'Free cancellation up to 48 hours prior to check-in date.' },
  },
  { timestamps: true }
);

export const SystemSetting = mongoose.model<ISystemSetting>('SystemSetting', SystemSettingSchema);
