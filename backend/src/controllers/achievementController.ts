import { Request, Response } from "express";
import mongoose from "mongoose";
import Achievement from "../models/Achievement.js";

export async function getPublicAchievements(_req: Request, res: Response): Promise<void> {
  try {
    const achievements = await Achievement.find({ isVisible: true })
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      achievements,
    });
  } catch (error) {
    console.error("Error fetching achievements:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch achievements",
    });
  }
}

export async function getAllAchievements(_req: Request, res: Response): Promise<void> {
  try {
    const achievements = await Achievement.find()
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      achievements,
    });
  } catch (error) {
    console.error("Error fetching all achievements:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch all achievements",
    });
  }
}

export async function createAchievement(req: Request, res: Response): Promise<void> {
  try {
    const { title, description, category, metric, date, link, order, isVisible } = req.body;

    // Validate required string fields
    if (!title || typeof title !== "string" || title.trim() === "" ||
        !description || typeof description !== "string" || description.trim() === "" ||
        !category || typeof category !== "string" || category.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Title, description and category are required",
      });
      return;
    }

    // Validate category enum
    const validCategories = ['Coding', 'Competition', 'Academic', 'Development', 'Recognition', 'Certification', 'Other'];
    if (!validCategories.includes(category)) {
      res.status(400).json({
        success: false,
        message: "Invalid category",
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
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedCategory = category.trim();
    const trimmedMetric = metric ? metric.trim() : '';
    const trimmedDate = date ? date.trim() : '';
    const trimmedLink = link ? link.trim() : '';

    // Build create data with only provided optional fields
    const createData: any = {
      title: trimmedTitle,
      description: trimmedDescription,
      category: trimmedCategory,
    };

    if (trimmedMetric) {
      createData.metric = trimmedMetric;
    }

    if (trimmedDate) {
      createData.date = trimmedDate;
    }

    if (trimmedLink) {
      createData.link = trimmedLink;
    }

    if (order !== undefined) {
      createData.order = order;
    }

    if (isVisible !== undefined) {
      createData.isVisible = isVisible;
    }

    // Create achievement
    const achievement = await Achievement.create(createData);

    res.status(201).json({
      success: true,
      message: "Achievement created successfully",
      achievement,
    });
  } catch (error) {
    console.error("Error creating achievement:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create achievement",
    });
  }
}

export async function updateAchievement(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { title, description, category, metric, date, link, order, isVisible } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid achievement ID",
      });
      return;
    }

    // Find achievement
    const achievement = await Achievement.findById(id);
    if (!achievement) {
      res.status(404).json({
        success: false,
        message: "Achievement not found",
      });
      return;
    }

    // Check if at least one allowed field is provided
    const hasUpdateField =
      title !== undefined ||
      description !== undefined ||
      category !== undefined ||
      metric !== undefined ||
      date !== undefined ||
      link !== undefined ||
      order !== undefined ||
      isVisible !== undefined;

    if (!hasUpdateField) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
      return;
    }

    // Validate string fields if provided
    if (title !== undefined) {
      if (typeof title !== "string" || title.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Title must be a non-empty string",
        });
        return;
      }
      achievement.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Description must be a non-empty string",
        });
        return;
      }
      achievement.description = description.trim();
    }

    if (category !== undefined) {
      if (typeof category !== "string" || category.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Category must be a non-empty string",
        });
        return;
      }
      const validCategories = ['Coding', 'Competition', 'Academic', 'Development', 'Recognition', 'Certification', 'Other'];
      if (!validCategories.includes(category)) {
        res.status(400).json({
          success: false,
          message: "Invalid category",
        });
        return;
      }
      achievement.category = category.trim() as "Coding" | "Competition" | "Academic" | "Development" | "Recognition" | "Certification" | "Other";
    }

    if (metric !== undefined) {
      achievement.metric = metric ? metric.trim() : '';
    }

    if (date !== undefined) {
      achievement.date = date ? date.trim() : '';
    }

    if (link !== undefined) {
      achievement.link = link ? link.trim() : '';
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
      achievement.order = order;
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
      achievement.isVisible = isVisible;
    }

    // Save achievement
    const updatedAchievement = await achievement.save();

    res.status(200).json({
      success: true,
      message: "Achievement updated successfully",
      achievement: updatedAchievement,
    });
  } catch (error) {
    console.error("Error updating achievement:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update achievement",
    });
  }
}

export async function deleteAchievement(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid achievement ID",
      });
      return;
    }

    // Find and delete achievement
    const achievement = await Achievement.findByIdAndDelete(id);
    if (!achievement) {
      res.status(404).json({
        success: false,
        message: "Achievement not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Achievement deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting achievement:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete achievement",
    });
  }
}

export async function toggleAchievementVisibility(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid achievement ID",
      });
      return;
    }

    // Find achievement
    const achievement = await Achievement.findById(id);
    if (!achievement) {
      res.status(404).json({
        success: false,
        message: "Achievement not found",
      });
      return;
    }

    // Toggle visibility
    achievement.isVisible = !achievement.isVisible;
    const updatedAchievement = await achievement.save();

    res.status(200).json({
      success: true,
      message: "Achievement visibility toggled successfully",
      achievement: updatedAchievement,
    });
  } catch (error) {
    console.error("Error toggling achievement visibility:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle achievement visibility",
    });
  }
}
