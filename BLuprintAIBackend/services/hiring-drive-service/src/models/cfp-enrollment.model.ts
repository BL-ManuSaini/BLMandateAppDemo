import mongoose, { Schema, Document } from 'mongoose';

export interface ICFPEnrollment extends Document {
  candidateId: string;
  coeId: string;
  requirementId: string;
  startedAt: Date;
  status: string;
  createdAt: Date;
}

const cfpEnrollmentSchema = new Schema<ICFPEnrollment>(
  {
    candidateId: { type: String, required: true, index: true },
    coeId: { type: String, required: true },
    requirementId: { type: String, required: true },
    startedAt: { type: Date },
    status: { type: String },
  },
  {
    timestamps: true,
    collection: 'cfp_enrollments',
  }
);

// Indexes
cfpEnrollmentSchema.index({ candidateId: 1 });
cfpEnrollmentSchema.index({ coeId: 1 });
cfpEnrollmentSchema.index({ requirementId: 1 });

export const CFPEnrollment = mongoose.model<ICFPEnrollment>('CFPEnrollment', cfpEnrollmentSchema);