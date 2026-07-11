import { Request, Response } from "express";
import mongoose from "mongoose";
import Experience from "../models/Experience.js";

export async function getPublicExperiences(_req: Request, res: Response): Promise<void> {
  try {
    const experiences = await Experience.find({ isVisible: true })
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      experiences,
    });
  } catch (error) {
    console.error("Error fetching experiences:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch experiences",
    });
  }
}

export async function getAllExperiences(_req: Request, res: Response): Promise<void> {
  try {
    const experiences = await Experience.find()
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      experiences,
    });
  } catch (error) {
    console.error("Error fetching all experiences:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch experiences",
    });
  }
}

export async function createExperience(req: Request, res: Response): Promise<void> {
  try {
    const { company, role, employmentType, location, startDate, endDate, currentlyWorking, description, technologies, companyUrl, order, isVisible } = req.body;

    // Validate required string fields
    if (!company || typeof company !== "string" || company.trim() === "" ||
        !role || typeof role !== "string" || role.trim() === "" ||
        !startDate || typeof startDate !== "string" || startDate.trim() === "" ||
        !description || typeof description !== "string" || description.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Company, role, start date, and description are required",
      });
      return;
    }

    // Validate employmentType enum
    const validEmploymentTypes = ["Internship", "Full-time", "Part-time", "Freelance", "Contract", "Other"];
    if (!employmentType || typeof employmentType !== "string" || !validEmploymentTypes.includes(employmentType.trim())) {
      res.status(400).json({
        success: false,
        message: "Employment type must be one of Internship, Full-time, Part-time, Freelance, Contract, or Other",
      });
      return;
    }

    // Validate technologies array
    if (technologies !== undefined) {
      if (!Array.isArray(technologies)) {
        res.status(400).json({
          success: false,
          message: "Technologies must be an array",
        });
        return;
      }
    }

    // Validate companyUrl if provided
    if (companyUrl !== undefined && companyUrl !== null && companyUrl !== "") {
      if (typeof companyUrl !== "string") {
        res.status(400).json({
          success: false,
          message: "Company URL must be a string",
        });
        return;
      }
      const trimmedUrl = companyUrl.trim();
      if (trimmedUrl !== "" && !trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
        res.status(400).json({
          success: false,
          message: "Company URL must start with http:// or https://",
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

    // Validate currentlyWorking if provided
    if (currentlyWorking !== undefined) {
      if (typeof currentlyWorking !== "boolean") {
        res.status(400).json({
          success: false,
          message: "Currently working must be a boolean",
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
    const trimmedCompany = company.trim();
    const trimmedRole = role.trim();
    const trimmedEmploymentType = employmentType.trim() as "Internship" | "Full-time" | "Part-time" | "Freelance" | "Contract" | "Other";
    const trimmedLocation = location ? location.trim() : "";
    const trimmedStartDate = startDate.trim();
    const trimmedEndDate = endDate ? endDate.trim() : "";
    const trimmedDescription = description.trim();
    const trimmedCompanyUrl = companyUrl ? companyUrl.trim() : "";

    // Sanitize technologies array
    const sanitizedTechnologies = technologies && Array.isArray(technologies)
      ? technologies
          .map((tech: any) => typeof tech === "string" ? tech.trim() : "")
          .filter((tech: string) => tech.length > 0)
      : [];

    // Handle currentlyWorking date logic
    let finalEndDate = trimmedEndDate;
    if (currentlyWorking === true) {
      finalEndDate = "";
    }

    // Build create data with only provided optional fields
    const createData: any = {
      company: trimmedCompany,
      role: trimmedRole,
      employmentType: trimmedEmploymentType,
      startDate: trimmedStartDate,
      endDate: finalEndDate,
      description: trimmedDescription,
      technologies: sanitizedTechnologies,
    };

    if (trimmedLocation) {
      createData.location = trimmedLocation;
    }

    if (trimmedCompanyUrl) {
      createData.companyUrl = trimmedCompanyUrl;
    }

    if (currentlyWorking !== undefined) {
      createData.currentlyWorking = currentlyWorking;
    }

    if (order !== undefined) {
      createData.order = order;
    }

    if (isVisible !== undefined) {
      createData.isVisible = isVisible;
    }

    // Create experience
    const experience = await Experience.create(createData);

    res.status(201).json({
      success: true,
      message: "Experience added successfully",
      experience,
    });
  } catch (error) {
    console.error("Error creating experience:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create experience",
    });
  }
}

export async function updateExperience(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { company, role, employmentType, location, startDate, endDate, currentlyWorking, description, technologies, companyUrl, order, isVisible } = req.body;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid experience ID",
      });
      return;
    }

    // Find experience
    const experience = await Experience.findById(id);
    if (!experience) {
      res.status(404).json({
        success: false,
        message: "Experience not found",
      });
      return;
    }

    // Check if at least one allowed field is provided
    const hasUpdateField =
      company !== undefined ||
      role !== undefined ||
      employmentType !== undefined ||
      location !== undefined ||
      startDate !== undefined ||
      endDate !== undefined ||
      currentlyWorking !== undefined ||
      description !== undefined ||
      technologies !== undefined ||
      companyUrl !== undefined ||
      order !== undefined ||
      isVisible !== undefined;

    if (!hasUpdateField) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
      return;
    }

    // Validate employmentType if provided
    if (employmentType !== undefined) {
      if (typeof employmentType !== "string" || employmentType.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Employment type must be a non-empty string",
        });
        return;
      }
      const validEmploymentTypes = ["Internship", "Full-time", "Part-time", "Freelance", "Contract", "Other"];
      if (!validEmploymentTypes.includes(employmentType.trim())) {
        res.status(400).json({
          success: false,
          message: "Employment type must be one of Internship, Full-time, Part-time, Freelance, Contract, or Other",
        });
        return;
      }
      experience.employmentType = employmentType.trim() as "Internship" | "Full-time" | "Part-time" | "Freelance" | "Contract" | "Other";
    }

    // Validate string fields if provided
    if (company !== undefined) {
      if (typeof company !== "string" || company.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Company must be a non-empty string",
        });
        return;
      }
      experience.company = company.trim();
    }

    if (role !== undefined) {
      if (typeof role !== "string" || role.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Role must be a non-empty string",
        });
        return;
      }
      experience.role = role.trim();
    }

    if (location !== undefined) {
      if (typeof location !== "string") {
        res.status(400).json({
          success: false,
          message: "Location must be a string",
        });
        return;
      }
      experience.location = location.trim();
    }

    if (startDate !== undefined) {
      if (typeof startDate !== "string" || startDate.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Start date must be a non-empty string",
        });
        return;
      }
      experience.startDate = startDate.trim();
    }

    if (endDate !== undefined) {
      if (typeof endDate !== "string") {
        res.status(400).json({
          success: false,
          message: "End date must be a string",
        });
        return;
      }
      experience.endDate = endDate.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Description must be a non-empty string",
        });
        return;
      }
      experience.description = description.trim();
    }

    if (companyUrl !== undefined) {
      if (typeof companyUrl !== "string") {
        res.status(400).json({
          success: false,
          message: "Company URL must be a string",
        });
        return;
      }
      const trimmedUrl = companyUrl.trim();
      if (trimmedUrl !== "" && !trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
        res.status(400).json({
          success: false,
          message: "Company URL must start with http:// or https://",
        });
        return;
      }
      experience.companyUrl = trimmedUrl;
    }

    // Validate technologies if provided
    if (technologies !== undefined) {
      if (!Array.isArray(technologies)) {
        res.status(400).json({
          success: false,
          message: "Technologies must be an array",
        });
        return;
      }
      experience.technologies = technologies
        .map((tech: any) => typeof tech === "string" ? tech.trim() : "")
        .filter((tech: string) => tech.length > 0);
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
      experience.order = order;
    }

    // Validate currentlyWorking if provided
    if (currentlyWorking !== undefined) {
      if (typeof currentlyWorking !== "boolean") {
        res.status(400).json({
          success: false,
          message: "Currently working must be a boolean",
        });
        return;
      }
      experience.currentlyWorking = currentlyWorking;
      // If currentlyWorking is set to true, clear endDate
      if (currentlyWorking === true) {
        experience.endDate = "";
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
      experience.isVisible = isVisible;
    }

    // Save experience
    const updatedExperience = await experience.save();

    res.status(200).json({
      success: true,
      message: "Experience updated successfully",
      experience: updatedExperience,
    });
  } catch (error) {
    console.error("Error updating experience:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update experience",
    });
  }
}

export async function deleteExperience(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid experience ID",
      });
      return;
    }

    // Find and delete experience
    const experience = await Experience.findByIdAndDelete(id);
    if (!experience) {
      res.status(404).json({
        success: false,
        message: "Experience not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Experience deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting experience:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete experience",
    });
  }
}

export async function toggleExperienceVisibility(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid experience ID",
      });
      return;
    }

    // Find experience
    const experience = await Experience.findById(id);
    if (!experience) {
      res.status(404).json({
        success: false,
        message: "Experience not found",
      });
      return;
    }

    // Toggle visibility
    experience.isVisible = !experience.isVisible;
    const updatedExperience = await experience.save();

    res.status(200).json({
      success: true,
      message: "Experience visibility updated successfully",
      experience: updatedExperience,
    });
  } catch (error) {
    console.error("Error toggling experience visibility:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle experience visibility",
    });
  }
}
