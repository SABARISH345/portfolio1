import mongoose, { Schema, Document } from 'mongoose';

export interface IAchievement extends Document {
  title: string;
  description: string;
  category: 'Coding' | 'Competition' | 'Academic' | 'Development' | 'Recognition' | 'Certification' | 'Other';
  metric: string;
  date: string;
  link: string;
  order: number;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AchievementSchema = new Schema<IAchievement>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Coding', 'Competition', 'Academic', 'Development', 'Recognition', 'Certification', 'Other']
    },
    metric: {
      type: String,
      trim: true,
      default: ''
    },
    date: {
      type: String,
      trim: true,
      default: ''
    },
    link: {
      type: String,
      trim: true,
      default: ''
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
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IAchievement>('Achievement', AchievementSchema);
