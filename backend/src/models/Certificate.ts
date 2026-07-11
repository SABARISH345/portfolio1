import mongoose, { Schema, Document } from 'mongoose';

export interface ICertificate extends Document {
  title: string;
  issuer: string;
  issueDate: string;
  skills: string[];
  credentialUrl: string;
  featured: boolean;
  category: 'Development' | 'Networking' | 'Cybersecurity' | 'Cloud' | 'Database' | 'AI / ML' | 'Other';
  order: number;
  isVisible: boolean;
  certificateUrl: string;
  certificatePublicId: string;
  certificateResourceType: 'image' | 'raw';
  certificateFormat: string;
  createdAt: Date;
  updatedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    issuer: {
      type: String,
      required: [true, 'Issuer is required'],
      trim: true
    },
    issueDate: {
      type: String,
      required: [true, 'Issue date is required'],
      trim: true
    },
    skills: {
      type: [String],
      required: [true, 'Skills are required'],
      validate: {
        validator: function(v: string[]) {
          return v && v.length > 0 && v.every(skill => skill && skill.trim().length > 0);
        },
        message: 'Skills must contain at least one non-empty skill'
      }
    },
    credentialUrl: {
      type: String,
      trim: true,
      default: ''
    },
    featured: {
      type: Boolean,
      required: true,
      default: false
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Development', 'Networking', 'Cybersecurity', 'Cloud', 'Database', 'AI / ML', 'Other']
    },
    order: {
      type: Number,
      required: true,
      default: 0
    },
    isVisible: {
      type: Boolean,
      required: true,
      default: true
    },
    certificateUrl: {
      type: String,
      required: [true, 'Certificate URL is required'],
      trim: true
    },
    certificatePublicId: {
      type: String,
      required: [true, 'Certificate public ID is required'],
      trim: true
    },
    certificateResourceType: {
      type: String,
      required: [true, 'Certificate resource type is required'],
      enum: ['image', 'raw']
    },
    certificateFormat: {
      type: String,
      required: [true, 'Certificate format is required'],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<ICertificate>('Certificate', CertificateSchema);
