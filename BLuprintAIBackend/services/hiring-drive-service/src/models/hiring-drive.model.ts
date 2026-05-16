import mongoose, { Schema, Document } from 'mongoose';
import { DriveStatus } from 'shared';

export interface IHiringDrive extends Document {
  coeId: string;
  driveName: string;
  date: Date;
  venue?: string;
  techCovered: string[];
  coordinatorId?: string;
  notes?: string;
  status: DriveStatus;
  createdAt: Date;
  updatedAt: Date;
}

const hiringDriveSchema = new Schema<IHiringDrive>(
  {
    coeId: { type: String, required: true, index: true },
    driveName: { type: String, required: true },
    date: { type: Date, required: true },
    venue: { type: String },
    techCovered: [{ type: String }],
    coordinatorId: { type: String },
    notes: { type: String },
    status: {
      type: String,
      enum: ['planned', 'completed', 'cancelled'],
      default: 'planned',
    },
  },
  {
    timestamps: true,
    collection: 'hiring_drives',
  }
);

// Indexes
hiringDriveSchema.index({ coeId: 1 });
hiringDriveSchema.index({ status: 1 });
hiringDriveSchema.index({ date: 1 });

export const HiringDrive = mongoose.model<IHiringDrive>('HiringDrive', hiringDriveSchema);