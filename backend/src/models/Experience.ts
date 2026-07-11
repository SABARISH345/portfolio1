import mongoose, { Document, Schema } from "mongoose";

export interface IExperience extends Document {
  company: string;
  role: string;
  employmentType: "Internship" | "Full-time" | "Part-time" | "Freelance" | "Contract" | "Other";
  location: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  description: string;
  technologies: string[];
  companyUrl: string;
  order: number;
  isVisible: boolean;
}

const experienceSchema = new Schema<IExperience>(
  {
    company: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    employmentType: {
      type: String,
      required: true,
      enum: ["Internship", "Full-time", "Part-time", "Freelance", "Contract", "Other"],
      trim: true,
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    startDate: {
      type: String,
      required: true,
      trim: true,
    },
    endDate: {
      type: String,
      trim: true,
      default: "",
    },
    currentlyWorking: {
      type: Boolean,
      required: true,
      default: false,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    technologies: {
      type: [String],
      default: [],
    },
    companyUrl: {
      type: String,
      trim: true,
      default: "",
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

const Experience = mongoose.model<IExperience>("Experience", experienceSchema);

export default Experience;
