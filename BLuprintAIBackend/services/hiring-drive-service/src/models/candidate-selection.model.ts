import mongoose, { Schema, Document } from 'mongoose';

export interface ICandidateSelection extends Document {
  hiringDriveId: string;
  candidateId: string;
  selectionStatus: string;
  scores: Map<string, number>;
  createdAt: Date;
}

const candidateSelectionSchema = new Schema<ICandidateSelection>(
  {
    hiringDriveId: { type: String, required: true, index: true },
    candidateId: { type: String, required: true, index: true },
    selectionStatus: { type: String },
    scores: { type: Map, of: Number },
  },
  {
    timestamps: true,
    collection: 'candidate_selections',
  }
);

// Indexes
candidateSelectionSchema.index({ hiringDriveId: 1 });
candidateSelectionSchema.index({ candidateId: 1 });

export const CandidateSelection = mongoose.model<ICandidateSelection>(
  'CandidateSelection',
  candidateSelectionSchema
);