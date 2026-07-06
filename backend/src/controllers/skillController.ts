import { Request, Response } from "express";
import mongoose from "mongoose";
import Skill from "../models/Skill.js";

export async function getPublicSkills(_req: Request, res: Response): Promise<void> {
  try {
    const skills = await Skill.find({ isVisible: true })
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      skills,
    });
  } catch (error) {
    console.error("Error fetching skills:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch skills",
    });
  }
}

export async function createSkill(req: Request, res: Response): Promise<void> {
  try {
    const { name, category, description, icon, order, isVisible } = req.body;

    // Validate required string fields
    if (!name || typeof name !== "string" || name.trim() === "" ||
        !category || typeof category !== "string" || category.trim() === "" ||
        !description || typeof description !== "string" || description.trim() === "" ||
        !icon || typeof icon !== "string" || icon.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Name, category, description and icon are required",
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
    const trimmedName = name.trim();
    const trimmedCategory = category.trim();
    const trimmedDescription = description.trim();
    const trimmedIcon = icon.trim();

    // Build create data with only provided optional fields
    const createData: any = {
      name: trimmedName,
      category: trimmedCategory,
      description: trimmedDescription,
      icon: trimmedIcon,
    };

    if (order !== undefined) {
      createData.order = order;
    }

    if (isVisible !== undefined) {
      createData.isVisible = isVisible;
    }

    // Create skill
    const skill = await Skill.create(createData);

    res.status(201).json({
      success: true,
      message: "Skill created successfully",
      skill,
    });
  } catch (error) {
    console.error("Error creating skill:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create skill",
    });
  }
}

export async function updateSkill(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { name, category, description, icon, order, isVisible } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid skill ID",
      });
      return;
    }

    // Find skill
    const skill = await Skill.findById(id);
    if (!skill) {
      res.status(404).json({
        success: false,
        message: "Skill not found",
      });
      return;
    }

    // Check if at least one allowed field is provided
    const hasUpdateField =
      name !== undefined ||
      category !== undefined ||
      description !== undefined ||
      icon !== undefined ||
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
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Name must be a non-empty string",
        });
        return;
      }
      skill.name = name.trim();
    }

    if (category !== undefined) {
      if (typeof category !== "string" || category.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Category must be a non-empty string",
        });
        return;
      }
      skill.category = category.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Description must be a non-empty string",
        });
        return;
      }
      skill.description = description.trim();
    }

    if (icon !== undefined) {
      if (typeof icon !== "string" || icon.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Icon must be a non-empty string",
        });
        return;
      }
      skill.icon = icon.trim();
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
      skill.order = order;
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
      skill.isVisible = isVisible;
    }

    // Save skill
    const updatedSkill = await skill.save();

    res.status(200).json({
      success: true,
      message: "Skill updated successfully",
      skill: updatedSkill,
    });
  } catch (error) {
    console.error("Error updating skill:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update skill",
    });
  }
}

export async function deleteSkill(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid skill ID",
      });
      return;
    }

    // Find and delete skill
    const skill = await Skill.findByIdAndDelete(id);
    if (!skill) {
      res.status(404).json({
        success: false,
        message: "Skill not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting skill:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete skill",
    });
  }
}
