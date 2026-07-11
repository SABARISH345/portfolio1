import { Request, Response } from "express";
import mongoose from "mongoose";
import Certificate from "../models/Certificate.js";
import cloudinary from "../config/cloudinary.js";

export async function getPublicCertificates(_req: Request, res: Response): Promise<void> {
  try {
    const certificates = await Certificate.find({ isVisible: true })
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      certificates,
    });
  } catch (error) {
    console.error("Error fetching certificates:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch certificates",
    });
  }
}

export async function getAllCertificates(_req: Request, res: Response): Promise<void> {
  try {
    const certificates = await Certificate.find()
      .sort({ order: 1, createdAt: 1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      certificates,
    });
  } catch (error) {
    console.error("Error fetching all certificates:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch certificates",
    });
  }
}

export async function createCertificate(req: Request, res: Response): Promise<void> {
  try {
    const { title, issuer, issueDate, skills, credentialUrl, featured, category, order, isVisible, certificateUrl, certificatePublicId, certificateResourceType, certificateFormat } = req.body;

    // Validate required string fields
    if (!title || typeof title !== "string" || title.trim() === "" ||
        !issuer || typeof issuer !== "string" || issuer.trim() === "" ||
        !issueDate || typeof issueDate !== "string" || issueDate.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Title, issuer, and issue date are required",
      });
      return;
    }

    // Validate skills array
    if (!skills || !Array.isArray(skills)) {
      res.status(400).json({
        success: false,
        message: "Skills must be an array",
      });
      return;
    }

    // Trim and filter empty skills
    const trimmedSkills = skills
      .map((skill: any) => typeof skill === "string" ? skill.trim() : "")
      .filter((skill: string) => skill.length > 0);

    if (trimmedSkills.length === 0) {
      res.status(400).json({
        success: false,
        message: "Skills must contain at least one non-empty string",
      });
      return;
    }

    // Validate category enum
    const validCategories = ["Development", "Networking", "Cybersecurity", "Cloud", "Database", "AI / ML", "Other"];
    if (!category || typeof category !== "string" || !validCategories.includes(category.trim())) {
      res.status(400).json({
        success: false,
        message: "Category must be one of Development, Networking, Cybersecurity, Cloud, Database, AI / ML, or Other",
      });
      return;
    }

    // Validate credentialUrl if provided
    if (credentialUrl !== undefined && credentialUrl !== null && credentialUrl !== "") {
      if (typeof credentialUrl !== "string") {
        res.status(400).json({
          success: false,
          message: "Credential URL must be a string",
        });
        return;
      }
      const trimmedUrl = credentialUrl.trim();
      if (trimmedUrl !== "" && !trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
        res.status(400).json({
          success: false,
          message: "Credential URL must start with http:// or https://",
        });
        return;
      }
    }

    // Validate certificate file fields
    if (!certificateUrl || typeof certificateUrl !== "string" || certificateUrl.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Certificate URL is required",
      });
      return;
    }

    const trimmedCertificateUrl = certificateUrl.trim();
    if (!trimmedCertificateUrl.startsWith("https://")) {
      res.status(400).json({
        success: false,
        message: "Certificate URL must start with https://",
      });
      return;
    }

    if (!certificatePublicId || typeof certificatePublicId !== "string" || certificatePublicId.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Certificate public ID is required",
      });
      return;
    }

    const validResourceTypes = ["image", "raw"];
    if (!certificateResourceType || typeof certificateResourceType !== "string" || !validResourceTypes.includes(certificateResourceType)) {
      res.status(400).json({
        success: false,
        message: "Certificate resource type must be image or raw",
      });
      return;
    }

    if (!certificateFormat || typeof certificateFormat !== "string" || certificateFormat.trim() === "") {
      res.status(400).json({
        success: false,
        message: "Certificate format is required",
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

    const certificate = new Certificate({
      title: title.trim(),
      issuer: issuer.trim(),
      issueDate: issueDate.trim(),
      skills: trimmedSkills,
      credentialUrl: credentialUrl ? credentialUrl.trim() : "",
      featured: featured !== undefined ? featured : false,
      category: category.trim(),
      order: order !== undefined ? order : 0,
      isVisible: isVisible !== undefined ? isVisible : true,
      certificateUrl: trimmedCertificateUrl,
      certificatePublicId: certificatePublicId.trim(),
      certificateResourceType,
      certificateFormat: certificateFormat.trim(),
    });

    const savedCertificate = await certificate.save();

    res.status(201).json({
      success: true,
      message: "Certificate created successfully",
      certificate: savedCertificate,
    });
  } catch (error) {
    console.error("Error creating certificate:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create certificate",
    });
  }
}

export async function updateCertificate(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid certificate ID",
      });
      return;
    }

    const { title, issuer, issueDate, skills, credentialUrl, featured, category, order, isVisible, certificateUrl, certificatePublicId, certificateResourceType, certificateFormat } = req.body;

    // Validate required string fields if provided
    if (title !== undefined) {
      if (typeof title !== "string" || title.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Title must be a non-empty string",
        });
        return;
      }
    }

    if (issuer !== undefined) {
      if (typeof issuer !== "string" || issuer.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Issuer must be a non-empty string",
        });
        return;
      }
    }

    if (issueDate !== undefined) {
      if (typeof issueDate !== "string" || issueDate.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Issue date must be a non-empty string",
        });
        return;
      }
    }

    // Validate skills array if provided
    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        res.status(400).json({
          success: false,
          message: "Skills must be an array",
        });
        return;
      }

      // Trim and filter empty skills
      const trimmedSkills = skills
        .map((skill: any) => typeof skill === "string" ? skill.trim() : "")
        .filter((skill: string) => skill.length > 0);

      if (trimmedSkills.length === 0) {
        res.status(400).json({
          success: false,
          message: "Skills must contain at least one non-empty string",
        });
        return;
      }
    }

    // Validate category if provided
    if (category !== undefined) {
      const validCategories = ["Development", "Networking", "Cybersecurity", "Cloud", "Database", "AI / ML", "Other"];
      if (typeof category !== "string" || !validCategories.includes(category.trim())) {
        res.status(400).json({
          success: false,
          message: "Category must be one of Development, Networking, Cybersecurity, Cloud, Database, AI / ML, or Other",
        });
        return;
      }
    }

    // Validate credentialUrl if provided
    if (credentialUrl !== undefined && credentialUrl !== null && credentialUrl !== "") {
      if (typeof credentialUrl !== "string") {
        res.status(400).json({
          success: false,
          message: "Credential URL must be a string",
        });
        return;
      }
      const trimmedUrl = credentialUrl.trim();
      if (trimmedUrl !== "" && !trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
        res.status(400).json({
          success: false,
          message: "Credential URL must start with http:// or https://",
        });
        return;
      }
    }

    // Validate certificate file fields if provided
    if (certificateUrl !== undefined) {
      if (typeof certificateUrl !== "string" || certificateUrl.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Certificate URL must be a non-empty string",
        });
        return;
      }
      const trimmedCertificateUrl = certificateUrl.trim();
      if (!trimmedCertificateUrl.startsWith("https://")) {
        res.status(400).json({
          success: false,
          message: "Certificate URL must start with https://",
        });
        return;
      }
    }

    if (certificatePublicId !== undefined) {
      if (typeof certificatePublicId !== "string" || certificatePublicId.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Certificate public ID must be a non-empty string",
        });
        return;
      }
    }

    if (certificateResourceType !== undefined) {
      const validResourceTypes = ["image", "raw"];
      if (typeof certificateResourceType !== "string" || !validResourceTypes.includes(certificateResourceType)) {
        res.status(400).json({
          success: false,
          message: "Certificate resource type must be image or raw",
        });
        return;
      }
    }

    if (certificateFormat !== undefined) {
      if (typeof certificateFormat !== "string" || certificateFormat.trim() === "") {
        res.status(400).json({
          success: false,
          message: "Certificate format must be a non-empty string",
        });
        return;
      }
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

    const certificate = await Certificate.findById(id);

    if (!certificate) {
      res.status(404).json({
        success: false,
        message: "Certificate not found",
      });
      return;
    }

    // Update fields
    if (title !== undefined) certificate.title = title.trim();
    if (issuer !== undefined) certificate.issuer = issuer.trim();
    if (issueDate !== undefined) certificate.issueDate = issueDate.trim();
    if (skills !== undefined) {
      const trimmedSkills = skills
        .map((skill: any) => typeof skill === "string" ? skill.trim() : "")
        .filter((skill: string) => skill.length > 0);
      certificate.skills = trimmedSkills;
    }
    if (credentialUrl !== undefined) certificate.credentialUrl = credentialUrl.trim();
    if (featured !== undefined) certificate.featured = featured;
    if (category !== undefined) certificate.category = category.trim();
    if (order !== undefined) certificate.order = order;
    if (isVisible !== undefined) certificate.isVisible = isVisible;
    // Only update certificate file fields if provided
    if (certificateUrl !== undefined) certificate.certificateUrl = certificateUrl.trim();
    if (certificatePublicId !== undefined) certificate.certificatePublicId = certificatePublicId.trim();
    if (certificateResourceType !== undefined) certificate.certificateResourceType = certificateResourceType;
    if (certificateFormat !== undefined) certificate.certificateFormat = certificateFormat.trim();

    const updatedCertificate = await certificate.save();

    res.status(200).json({
      success: true,
      message: "Certificate updated successfully",
      certificate: updatedCertificate,
    });
  } catch (error) {
    console.error("Error updating certificate:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update certificate",
    });
  }
}

export async function deleteCertificate(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid certificate ID",
      });
      return;
    }

    const certificate = await Certificate.findByIdAndDelete(id);

    if (!certificate) {
      res.status(404).json({
        success: false,
        message: "Certificate not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Certificate deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting certificate:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete certificate",
    });
  }
}

export async function toggleCertificateVisibility(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid certificate ID",
      });
      return;
    }

    const certificate = await Certificate.findById(id);

    if (!certificate) {
      res.status(404).json({
        success: false,
        message: "Certificate not found",
      });
      return;
    }

    // Toggle visibility
    certificate.isVisible = !certificate.isVisible;
    const updatedCertificate = await certificate.save();

    res.status(200).json({
      success: true,
      message: certificate.isVisible ? "Certificate is now visible" : "Certificate is now hidden",
      certificate: updatedCertificate,
    });
  } catch (error) {
    console.error("Error toggling certificate visibility:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle certificate visibility",
    });
  }
}

export async function uploadCertificateFile(req: Request, res: Response): Promise<void> {
  try {
    // Check if file was uploaded
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "No certificate file was provided.",
      });
      return;
    }

    // Determine resource type and format based on mimetype
    const isPdf = req.file.mimetype === 'application/pdf';
    const resourceType = isPdf ? 'raw' : 'image';
    const format = isPdf ? 'pdf' : req.file.mimetype.split('/')[1];

    // Upload to Cloudinary using stream upload from buffer
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "portfolio/certificates",
        resource_type: resourceType,
        format: isPdf ? undefined : format,
      },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary upload error:", error);
          res.status(500).json({
            success: false,
            message: "Unable to upload certificate. Please try again.",
          });
          return;
        }

        // Return safe upload information
        res.status(200).json({
          success: true,
          message: "Certificate uploaded successfully",
          certificateUrl: result.secure_url,
          certificatePublicId: result.public_id,
          certificateResourceType: resourceType,
          certificateFormat: format,
        });
      }
    );

    // Convert buffer to stream and upload
    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error("Error uploading certificate file:", error);
    res.status(500).json({
      success: false,
      message: "Unable to upload certificate. Please try again.",
    });
  }
}
