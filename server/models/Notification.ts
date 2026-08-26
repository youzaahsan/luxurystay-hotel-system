import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  recipient: mongoose.Types.ObjectId; // User or null for role-broadcast
  targetRole?: 'admin' | 'manager' | 'receptionist' | 'housekeeping' | 'guest';
  title: string;
  message: string;
  type: 'reservation' | 'checkin' | 'checkout' | 'maintenance' | 'housekeeping' | 'payment' | 'service' | 'feedback' | 'system';
  link?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema: Schema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User' },
    targetRole: {
      type: String,
      enum: ['admin', 'manager', 'receptionist', 'housekeeping', 'guest'],
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['reservation', 'checkin', 'checkout', 'maintenance', 'housekeeping', 'payment', 'service', 'feedback', 'system'],
      default: 'system',
    },
    link: { type: String },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
