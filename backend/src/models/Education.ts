import mongoose, { Document, Schema } from "mongoose";

export interface IEducation extends Document {
  level: "PHD" | "PG" | "UG" | "DIPLOMA" | "HSC" | "SSLC" | "CERTIFICATION" | "OTHER";
  degree: string;
  course?: string;
  institution: string;
  location: string;
  startYear: string;
  endYear: string;
  current: boolean;
  score?: string;
  description: string;
  order: number;
  isVisible: boolean;
}

const educationSchema = new Schema<IEducation>(
  {
    level: {
      type: String,
      required: true,
      enum: ["PHD", "PG", "UG", "DIPLOMA", "HSC", "SSLC", "CERTIFICATION", "OTHER"],
      trim: true,
    },
    degree: {
      type: String,
      required: true,
      trim: true,
    },
    course: {
      type: String,
      trim: true,
    },
    institution: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    startYear: {
      type: String,
      required: true,
      trim: true,
    },
    endYear: {
      type: String,
      required: true,
      trim: true,
    },
    current: {
      type: Boolean,
      required: true,
      default: false,
    },
    score: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
    isVisible: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Education = mongoose.model<IEducation>("Education", educationSchema);

export default Education;
