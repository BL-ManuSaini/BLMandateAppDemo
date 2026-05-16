import mongoose, { Schema, Document } from 'mongoose';
import { CandidateStatus } from 'shared';

export interface ICandidate extends Document {
  coeId: number;
  name: string;
  email: string;
  phone: string;
  graduationYear: number;
  stream: string;
  skills: string[];
  resumeLink?: string;
  cgpa: number;
  status: CandidateStatus;
  externalKey: string;
  availabilityDate: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

const candidateSchema = new Schema<ICandidate>(
  {
    coeId: { type: Number, required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    graduationYear: { type: Number, required: true },
    stream: { type: String, required: true },
    skills: [{ type: String }],
    resumeLink: { type: String },
    cgpa: { type: Number, min: 0, max: 10, default: 0 },
    status: {
      type: String,
      enum: ['Selected', 'Proposed', 'Mapped', 'Discussed', 'LOI Sent', 'LOI Signed', 'CFP Started', 'Dropped'],
      default: 'Selected',
    },
    externalKey: { type: String, unique: true },
    availabilityDate: { type: String },
    avatar: { type: String },
  },
  {
    timestamps: true,
    collection: 'candidates',
  }
);

// Indexes
candidateSchema.index({ coeId: 1, status: 1 });
candidateSchema.index({ email: 1 }, { unique: true });
candidateSchema.index({ status: 1 });
candidateSchema.index({ skills: 1 });

// Pre-save hook to generate externalKey
candidateSchema.pre('save', function (next) {
  if (!this.externalKey) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).slice(2, 6);
    this.externalKey = `IMP-${timestamp}-${random}`.toUpperCase();
  }
  next();
});

export const Candidate = mongoose.model<ICandidate>('Candidate', candidateSchema);