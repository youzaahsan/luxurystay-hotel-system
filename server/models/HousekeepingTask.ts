import mongoose, { Schema, Document } from 'mongoose';

export type HousekeepingStatus = 'Pending' | 'Assigned' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface IHousekeepingTask extends Document {
  room: mongoose.Types.ObjectId;
  assignedStaff?: mongoose.Types.ObjectId;
  taskType: 'Cleaning' | 'Deep Clean' | 'Turndown Service' | 'Inspection' | 'Restock';
  priority: TaskPriority;
  dueDate?: Date;
  completedAt?: Date;
  notes?: string;
  status: HousekeepingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const HousekeepingTaskSchema: Schema = new Schema(
  {
    room: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    assignedStaff: { type: Schema.Types.ObjectId, ref: 'User' },
    taskType: {
      type: String,
      enum: ['Cleaning', 'Deep Clean', 'Turndown Service', 'Inspection', 'Restock'],
      default: 'Cleaning',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    dueDate: { type: Date },
    completedAt: { type: Date },
    notes: { type: String },
    status: {
      type: String,
      enum: ['Pending', 'Assigned', 'In Progress', 'Completed'],
      default: 'Pending',
      index: true,
    },
  },
  { timestamps: true }
);

export const HousekeepingTask = mongoose.model<IHousekeepingTask>('HousekeepingTask', HousekeepingTaskSchema);
