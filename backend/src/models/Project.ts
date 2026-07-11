import mongoose, { Document, Schema } from "mongoose";

export interface IProject extends Document {
  title: string;
  description: string;
  image: string;
  technologies: string[];
  category: "Full Stack" | "Frontend" | "Backend" | "Mobile" | "AI / ML" | "Other";
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  order: number;
  isVisible: boolean;
}

const projectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    technologies: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => arr.length > 0 && arr.every(s => s.trim().length > 0),
        message: "Technologies must be a non-empty array of non-empty strings",
      },
    },
    category: {
      type: String,
      required: true,
      enum: ["Full Stack", "Frontend", "Backend", "Mobile", "AI / ML", "Other"],
      trim: true,
    },
    liveUrl: {
      type: String,
      trim: true,
      default: "",
    },
    githubUrl: {
      type: String,
      trim: true,
      default: "",
    },
    featured: {
      type: Boolean,
      required: true,
      default: false,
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

const Project = mongoose.model<IProject>("Project", projectSchema);

export default Project;
