import mongoose, { Schema, Document } from 'mongoose';

export type MaintenanceStatus = 'Pending' | 'Assigned' | 'In Progress' | 'Resolved' | 'Cancelled';

export interface IMaintenanceRequest extends Document {
  room: mongoose.Types.ObjectId;
  reporter: mongoose.Types.ObjectId;
  issueType: 'Plumbing' | 'Electrical' | 'HVAC' | 'Furniture' | 'Appliance' | 'Structural' | 'Other';
  description: string;
  image?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  assignedStaff?: mongoose.Types.ObjectId;
  resolutionDate?: Date;
  resolutionNotes?: string;
  status: MaintenanceStatus;
  createdAt: Date;
  updatedAt: Date;
}

const MaintenanceRequestSchema: Schema = new Schema(
  {
    room: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    issueType: {
      type: String,
      enum: ['Plumbing', 'Electrical', 'HVAC', 'Furniture', 'Appliance', 'Structural', 'Other'],
      default: 'Other',
    },
    description: { type: String, required: true },
    image: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    assignedStaff: { type: Schema.Types.ObjectId, ref: 'User' },
    resolutionDate: { type: Date },
    resolutionNotes: { type: String },
    status: {
      type: String,
      enum: ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
  },
  { timestamps: true }
);

export const MaintenanceRequest = mongoose.model<IMaintenanceRequest>('MaintenanceRequest', MaintenanceRequestSchema);
