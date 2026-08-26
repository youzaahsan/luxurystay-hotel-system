import mongoose, { Schema, Document } from 'mongoose';

export interface IFeedback extends Document {
  guest: mongoose.Types.ObjectId;
  reservation?: mongoose.Types.ObjectId;
  overallRating: number;
  serviceRating: number;
  cleanlinessRating: number;
  roomRating: number;
  staffRating: number;
  comments: string;
  response?: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FeedbackSchema: Schema = new Schema(
  {
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation' },
    overallRating: { type: Number, required: true, min: 1, max: 5 },
    serviceRating: { type: Number, required: true, min: 1, max: 5 },
    cleanlinessRating: { type: Number, required: true, min: 1, max: 5 },
    roomRating: { type: Number, required: true, min: 1, max: 5 },
    staffRating: { type: Number, required: true, min: 1, max: 5 },
    comments: { type: String, required: true },
    response: { type: String },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Feedback = mongoose.model<IFeedback>('Feedback', FeedbackSchema);
