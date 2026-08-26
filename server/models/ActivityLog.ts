import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityLog extends Document {
  user?: mongoose.Types.ObjectId;
  userName?: string;
  userRole?: string;
  action: string;
  module: string;
  description: string;
  recordId?: string;
  ipAddress?: string;
  createdAt: Date;
}

const ActivityLogSchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, default: 'System' },
    userRole: { type: String, default: 'system' },
    action: { type: String, required: true },
    module: { type: String, required: true },
    description: { type: String, required: true },
    recordId: { type: String },
    ipAddress: { type: String, default: '127.0.0.1' },
  },
  { timestamps: true }
);

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
