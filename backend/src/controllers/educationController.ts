import { Request, Response } from "express";
import mongoose from "mongoose";
import Education from "../models/Education.js";

export async function getPublicEducation(_req: Request, res: Response): Promise<void> {
  try {
    const education = await Education.find({ isVisible: true })
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      education,
    });
  } catch (error) {
    console.error("Error fetching education:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch education",
    });
  }
}

export async function getAllEducation(_req: Request, res: Response): Promise<void> {
  try {
    const education = await Education.find()
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      education,
    });
  } catch (error) {
    console.error("Error fetching all education:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch education",
    });
  }
}

export async function createEducation(req: Request, res: Response): Promise<void> {
  try {
    const { level, degree, course, institution, location, startYear, endYear, current, score, description, order, isVisible } = req.body;

    // Validate required string fields
    if (!level || typeof level !== "string" || level.trim() === "" ||
        !degree || typeof degree !== "string" || degree.trim() === "" ||
        !institution || typeof institution !== "string" || institution.trim() === "" ||
        !location || typeof location !== "string" || location.trim() === "" ||
        !startYear || typeof startYear !== "string" || startYear.trim() === "" ||
        !endYear || typeof endYear !== "string" || endYear.trim() === "" ||
        !description || typeof description !== "string" || description.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Level, degree, institution, location, start year, end year and description are required",
      });
      return;
    }

    // Validate level enum
    const validLevels = ["PHD", "PG", "UG", "DIPLOMA", "HSC", "SSLC", "CERTIFICATION", "OTHER"];
    if (!validLevels.includes(level.trim())) {
      res.status(400).json({
        success: false,
        message: "Level must be one of PHD, PG, UG, DIPLOMA, HSC, SSLC, CERTIFICATION, or OTHER",
      });
      return;
    }

    // Validate order if provided
    if (order !== undefined) {
      if (typeof order !== "number" || !Number.isFinite(order)) {
        res.status(400).json({
          success: false,
          message: "Order must be a valid number",
        });
        return;
      }
    }

    // Validate current if provided
    if (current !== undefined) {
      if (typeof current !== "boolean") {
        res.status(400).json({
          success: false,
          message: "Current must be a boolean",
        });
        return;
      }
    }

    // Validate isVisible if provided
    if (isVisible !== undefined) {
      if (typeof isVisible !== "boolean") {
        res.status(400).json({
          success: false,
          message: "isVisible must be a boolean",
        });
        return;
      }
    }

    // Trim string fields
    const trimmedLevel = level.trim();
    const trimmedDegree = degree.trim();
    const trimmedInstitution = institution.trim();
    const trimmedLocation = location.trim();
    const trimmedStartYear = startYear.trim();
    const trimmedEndYear = endYear.trim();
    const trimmedDescription = description.trim();
    const trimmedCourse = course ? course.trim() : undefined;
    const trimmedScore = score ? score.trim() : undefined;

    // Build create data with only provided optional fields
    const createData: any = {
      level: trimmedLevel,
      degree: trimmedDegree,
      institution: trimmedInstitution,
      location: trimmedLocation,
      startYear: trimmedStartYear,
      endYear: trimmedEndYear,
      description: trimmedDescription,
    };

    if (trimmedCourse) {
      createData.course = trimmedCourse;
    }

    if (trimmedScore) {
      createData.score = trimmedScore;
    }

    if (current !== undefined) {
      createData.current = current;
    }

    if (order !== undefined) {
      createData.order = order;
    }

    if (isVisible !== undefined) {
      createData.isVisible = isVisible;
    }

    // Create education
    const education = await Education.create(createData);

    res.status(201).json({
      success: true,
      message: "Education created successfully",
      education,
    });
  } catch (error) {
    console.error("Error creating education:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create education",
    });
  }
}

export async function updateEducation(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { level, degree, course, institution, location, startYear, endYear, current, score, description, order, isVisible } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid education ID",
      });
      return;
    }

    // Find education
    const education = await Education.findById(id);
    if (!education) {
      res.status(404).json({
        success: false,
        message: "Education not found",
      });
      return;
    }

    // Check if at least one allowed field is provided
    const hasUpdateField =
      level !== undefined ||
      degree !== undefined ||
      course !== undefined ||
      institution !== undefined ||
      location !== undefined ||
      startYear !== undefined ||
      endYear !== undefined ||
      current !== undefined ||
      score !== undefined ||
      description !== undefined ||
      order !== undefined ||
      isVisible !== undefined;

    if (!hasUpdateField) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
      return;
    }

    // Validate level if provided
    if (level !== undefined) {
      if (typeof level !== "string" || level.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Level must be a non-empty string",
        });
        return;
      }
      const validLevels = ["PHD", "PG", "UG", "DIPLOMA", "HSC", "SSLC", "CERTIFICATION", "OTHER"];
      if (!validLevels.includes(level.trim())) {
        res.status(400).json({
          success: false,
          message: "Level must be one of PHD, PG, UG, DIPLOMA, HSC, SSLC, CERTIFICATION, or OTHER",
        });
        return;
      }
      education.level = level.trim() as "PHD" | "PG" | "UG" | "DIPLOMA" | "HSC" | "SSLC" | "CERTIFICATION" | "OTHER";
    }

    // Validate string fields if provided
    if (degree !== undefined) {
      if (typeof degree !== "string" || degree.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Degree must be a non-empty string",
        });
        return;
      }
      education.degree = degree.trim();
    }

    if (course !== undefined) {
      if (typeof course !== "string" || course.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Course must be a non-empty string",
        });
        return;
      }
      education.course = course.trim();
    }

    if (institution !== undefined) {
      if (typeof institution !== "string" || institution.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Institution must be a non-empty string",
        });
        return;
      }
      education.institution = institution.trim();
    }

    if (location !== undefined) {
      if (typeof location !== "string" || location.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Location must be a non-empty string",
        });
        return;
      }
      education.location = location.trim();
    }

    if (startYear !== undefined) {
      if (typeof startYear !== "string" || startYear.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Start year must be a non-empty string",
        });
        return;
      }
      education.startYear = startYear.trim();
    }

    if (endYear !== undefined) {
      if (typeof endYear !== "string" || endYear.trim() === "") {
        res.status(400).json({
          success: false,
          message: "End year must be a non-empty string",
        });
        return;
      }
      education.endYear = endYear.trim();
    }

    if (score !== undefined) {
      if (typeof score !== "string" || score.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Score must be a non-empty string",
        });
        return;
      }
      education.score = score.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Description must be a non-empty string",
        });
        return;
      }
      education.description = description.trim();
    }

    // Validate order if provided
    if (order !== undefined) {
      if (typeof order !== "number" || !Number.isFinite(order)) {
        res.status(400).json({
          success: false,
          message: "Order must be a valid number",
        });
        return;
      }
      education.order = order;
    }

    // Validate current if provided
    if (current !== undefined) {
      if (typeof current !== "boolean") {
        res.status(400).json({
          success: false,
          message: "Current must be a boolean",
        });
        return;
      }
      education.current = current;
    }

    // Validate isVisible if provided
    if (isVisible !== undefined) {
      if (typeof isVisible !== "boolean") {
        res.status(400).json({
          success: false,
          message: "isVisible must be a boolean",
        });
        return;
      }
      education.isVisible = isVisible;
    }

    // Save education
    const updatedEducation = await education.save();

    res.status(200).json({
      success: true,
      message: "Education updated successfully",
      education: updatedEducation,
    });
  } catch (error) {
    console.error("Error updating education:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update education",
    });
  }
}

export async function deleteEducation(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid education ID",
      });
      return;
    }

    // Find and delete education
    const education = await Education.findByIdAndDelete(id);
    if (!education) {
      res.status(404).json({
        success: false,
        message: "Education not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Education deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting education:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete education",
    });
  }
}

export async function toggleEducationVisibility(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid education ID",
      });
      return;
    }

    // Find education
    const education = await Education.findById(id);
    if (!education) {
      res.status(404).json({
        success: false,
        message: "Education not found",
      });
      return;
    }

    // Toggle visibility
    education.isVisible = !education.isVisible;
    const updatedEducation = await education.save();

    res.status(200).json({
      success: true,
      message: "Education visibility toggled successfully",
      education: updatedEducation,
    });
  } catch (error) {
    console.error("Error toggling education visibility:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle education visibility",
    });
  }
}
