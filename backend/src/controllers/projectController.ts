import { Request, Response } from "express";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import cloudinary from "../config/cloudinary.js";

export async function getPublicProjects(_req: Request, res: Response): Promise<void> {
  try {
    const projects = await Project.find({ isVisible: true })
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
}

export async function getAllProjects(_req: Request, res: Response): Promise<void> {
  try {
    const projects = await Project.find()
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Error fetching all projects:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
}

export async function createProject(req: Request, res: Response): Promise<void> {
  try {
    const { title, description, image, technologies, category, liveUrl, githubUrl, featured, order, isVisible } = req.body;

    // Validate required string fields
    if (!title || typeof title !== "string" || title.trim() === "" ||
        !description || typeof description !== "string" || description.trim() === "" ||
        !image || typeof image !== "string" || image.trim() === "" ||
        !category || typeof category !== "string" || category.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Title, description, image and category are required",
      });
      return;
    }

    // Validate technologies array
    if (!technologies || !Array.isArray(technologies)) {
      res.status(400).json({
        success: false,
        message: "Technologies must be an array",
      });
      return;
    }

    // Trim and filter empty technologies
    const trimmedTechnologies = technologies
      .map((tech: any) => typeof tech === "string" ? tech.trim() : "")
      .filter((tech: string) => tech.length > 0);

    if (trimmedTechnologies.length === 0) {
      res.status(400).json({
        success: false,
        message: "Technologies must contain at least one non-empty string",
      });
      return;
    }

    // Validate category enum
    const validCategories = ["Full Stack", "Frontend", "Backend", "Mobile", "AI / ML", "Other"];
    if (!validCategories.includes(category.trim())) {
      res.status(400).json({
        success: false,
        message: "Category must be one of Full Stack, Frontend, Backend, Mobile, AI / ML, or Other",
      });
      return;
    }

    // Validate featured if provided
    if (featured !== undefined) {
      if (typeof featured !== "boolean") {
        res.status(400).json({
          success: false,
          message: "Featured must be a boolean",
        });
        return;
      }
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

    // Validate optional URLs
    const trimmedLiveUrl = liveUrl ? liveUrl.trim() : "";
    const trimmedGithubUrl = githubUrl ? githubUrl.trim() : "";

    if (trimmedLiveUrl && !isValidUrl(trimmedLiveUrl)) {
      res.status(400).json({
        success: false,
        message: "Live URL must be a valid http:// or https:// URL",
      });
      return;
    }

    if (trimmedGithubUrl && !isValidUrl(trimmedGithubUrl)) {
      res.status(400).json({
        success: false,
        message: "GitHub URL must be a valid http:// or https:// URL",
      });
      return;
    }

    // Trim string fields
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedImage = image.trim();
    const trimmedCategory = category.trim();

    // Build create data with only provided optional fields
    const createData: any = {
      title: trimmedTitle,
      description: trimmedDescription,
      image: trimmedImage,
      technologies: trimmedTechnologies,
      category: trimmedCategory,
      liveUrl: trimmedLiveUrl,
      githubUrl: trimmedGithubUrl,
    };

    if (featured !== undefined) {
      createData.featured = featured;
    }

    if (order !== undefined) {
      createData.order = order;
    }

    if (isVisible !== undefined) {
      createData.isVisible = isVisible;
    }

    // Create project
    const project = await Project.create(createData);

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
}

export async function updateProject(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { title, description, image, technologies, category, liveUrl, githubUrl, featured, order, isVisible } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    // Find project
    const project = await Project.findById(id);
    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    // Check if at least one allowed field is provided
    const hasUpdateField =
      title !== undefined ||
      description !== undefined ||
      image !== undefined ||
      technologies !== undefined ||
      category !== undefined ||
      liveUrl !== undefined ||
      githubUrl !== undefined ||
      featured !== undefined ||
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
      project.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Description must be a non-empty string",
        });
        return;
      }
      project.description = description.trim();
    }

    if (image !== undefined) {
      if (typeof image !== "string" || image.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Image must be a non-empty string",
        });
        return;
      }
      project.image = image.trim();
    }

    if (technologies !== undefined) {
      if (!Array.isArray(technologies)) {
        res.status(400).json({
          success: false,
          message: "Technologies must be an array",
        });
        return;
      }

      const trimmedTechnologies = technologies
        .map((tech: any) => typeof tech === "string" ? tech.trim() : "")
        .filter((tech: string) => tech.length > 0);

      if (trimmedTechnologies.length === 0) {
        res.status(400).json({
          success: false,
          message: "Technologies must contain at least one non-empty string",
        });
        return;
      }

      project.technologies = trimmedTechnologies;
    }

    if (category !== undefined) {
      if (typeof category !== "string" || category.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Category must be a non-empty string",
        });
        return;
      }

      const validCategories = ["Full Stack", "Frontend", "Backend", "Mobile", "AI / ML", "Other"];
      if (!validCategories.includes(category.trim())) {
        res.status(400).json({
          success: false,
          message: "Category must be one of Full Stack, Frontend, Backend, Mobile, AI / ML, or Other",
        });
        return;
      }

      project.category = category.trim() as "Full Stack" | "Frontend" | "Backend" | "Mobile" | "AI / ML" | "Other";
    }

    if (liveUrl !== undefined) {
      const trimmedLiveUrl = liveUrl.trim();
      if (trimmedLiveUrl && !isValidUrl(trimmedLiveUrl)) {
        res.status(400).json({
          success: false,
          message: "Live URL must be a valid http:// or https:// URL",
        });
        return;
      }
      project.liveUrl = trimmedLiveUrl;
    }

    if (githubUrl !== undefined) {
      const trimmedGithubUrl = githubUrl.trim();
      if (trimmedGithubUrl && !isValidUrl(trimmedGithubUrl)) {
        res.status(400).json({
          success: false,
          message: "GitHub URL must be a valid http:// or https:// URL",
        });
        return;
      }
      project.githubUrl = trimmedGithubUrl;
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
      project.order = order;
    }

    // Validate featured if provided
    if (featured !== undefined) {
      if (typeof featured !== "boolean") {
        res.status(400).json({
          success: false,
          message: "Featured must be a boolean",
        });
        return;
      }
      project.featured = featured;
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
      project.isVisible = isVisible;
    }

    // Save project
    const updatedProject = await project.save();

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project: updatedProject,
    });
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
}

export async function deleteProject(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    // Find and delete project
    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
}

export async function toggleProjectVisibility(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    // Find project
    const project = await Project.findById(id);
    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    // Toggle visibility
    project.isVisible = !project.isVisible;
    const updatedProject = await project.save();

    res.status(200).json({
      success: true,
      message: "Project visibility toggled successfully",
      project: updatedProject,
    });
  } catch (error) {
    console.error("Error toggling project visibility:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle project visibility",
    });
  }
}

export async function uploadProjectImage(req: Request, res: Response): Promise<void> {
  try {
    // Check if file was uploaded
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "No image file was provided.",
      });
      return;
    }

    // Upload to Cloudinary using stream upload from buffer
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "portfolio/projects",
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary upload error:", error);
          res.status(500).json({
            success: false,
            message: "Unable to upload image. Please try again.",
          });
          return;
        }

        // Return safe upload information
        res.status(200).json({
          success: true,
          message: "Project image uploaded successfully",
          imageUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    // Convert buffer to stream and upload
    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error("Error uploading project image:", error);
    res.status(500).json({
      success: false,
      message: "Unable to upload image. Please try again.",
    });
  }
}

// Helper function to validate URLs
function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
