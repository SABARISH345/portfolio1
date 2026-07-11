import { Request, Response } from "express";
import Profile from "../models/Profile.js";
import cloudinary from "../config/cloudinary.js";

// Helper function to fetch CV PDF buffer with binary-safe handling
async function getCvPdfBuffer(): Promise<Buffer> {
  try {
    // Get the singleton Profile document
    const profile = await Profile.findOne();

    if (!profile) {
      throw new Error("PROFILE_NOT_FOUND");
    }

    // Check if CV URL exists and is valid
    const cvUrl = profile.cvUrl;
    if (!cvUrl || !cvUrl.trim()) {
      throw new Error("CV_URL_MISSING");
    }

    // Generate authenticated Cloudinary URL from public ID
    const cvPublicId = profile.cvPublicId;
    if (!cvPublicId) {
      throw new Error("CV_PUBLIC_ID_MISSING");
    }

    // Use Cloudinary SDK to generate authenticated URL
    const sourceUrl = cloudinary.url(cvPublicId, {
      resource_type: "raw",
      type: "upload",
      secure: true,
      sign_url: true,
    });

    console.log("GENERATED CLOUDINARY SOURCE URL:", sourceUrl);

    // Fetch the CV from Cloudinary using the authenticated URL
    const response = await fetch(sourceUrl);

    console.log("CLOUDINARY CV FETCH STATUS:", response.status);
    console.log("CLOUDINARY CV CONTENT TYPE:", response.headers.get("content-type"));

    if (!response.ok) {
      const errorText = await response.text();
      console.error("CLOUDINARY ERROR RESPONSE:", errorText);
      if (response.status === 401 || response.status === 403) {
        throw new Error("CLOUDINARY_ACCESS_DENIED");
      }
      throw new Error("CLOUDINARY_FETCH_ERROR");
    }

    // Convert response to ArrayBuffer then to Buffer
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Verify PDF signature
    const pdfSignature = buffer.subarray(0, 5).toString();
    console.log("PDF SIGNATURE:", pdfSignature);
    if (pdfSignature !== "%PDF-") {
      throw new Error("INVALID_PDF");
    }

    return buffer;
  } catch (error) {
    console.error("ERROR FETCHING CV PDF BUFFER:", error);
    throw error;
  }
}

export async function getPublicProfile(_req: Request, res: Response): Promise<void> {
  try {
    // Get the singleton Profile document
    const profile = await Profile.findOne().select("-__v");

    if (!profile) {
      res.status(404).json({
        success: false,
        message: "Profile not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    // Get the singleton Profile document
    const profile = await Profile.findOne();

    if (!profile) {
      res.status(404).json({
        success: false,
        message: "Profile not found",
      });
      return;
    }

    const updateData = req.body;

    console.log("PROFILE UPDATE BODY:", updateData);

    // Helper to safely merge nested objects
    function mergeNested(target: any, source: any): void {
      for (const key in source) {
        if (source[key] !== undefined && source[key] !== null) {
          if (typeof source[key] === "object" && !Array.isArray(source[key])) {
            if (!target[key]) {
              target[key] = {};
            }
            mergeNested(target[key], source[key]);
          } else {
            target[key] = source[key];
          }
        }
      }
    }

    // Merge the update data into the existing profile
    mergeNested(profile, updateData);

    // Explicitly handle CV fields to ensure they're saved
    if (typeof req.body.cvUrl === "string") {
      profile.cvUrl = req.body.cvUrl;
    }
    if (typeof req.body.cvPublicId === "string") {
      profile.cvPublicId = req.body.cvPublicId;
    }

    console.log("CV URL BEFORE SAVE:", profile.cvUrl);
    console.log("CV PUBLIC ID BEFORE SAVE:", profile.cvPublicId);

    // Save the updated profile
    const updatedProfile = await profile.save();

    console.log("SAVED CV URL:", updatedProfile.cvUrl);
    console.log("SAVED CV PUBLIC ID:", updatedProfile.cvPublicId);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile: updatedProfile,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
}

export async function uploadProfilePhoto(req: Request, res: Response): Promise<void> {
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
        folder: "portfolio/profile",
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
          message: "Profile photo uploaded successfully.",
          imageUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    // Convert buffer to stream and upload
    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error("Error uploading profile photo:", error);
    res.status(500).json({
      success: false,
      message: "Unable to upload image. Please try again.",
    });
  }
}

export async function uploadProfileCv(req: Request, res: Response): Promise<void> {
  try {
    // Check if file was uploaded
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "No CV file was provided.",
      });
      return;
    }

    // Get the singleton Profile document
    const profile = await Profile.findOne();

    if (!profile) {
      res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
      return;
    }

    // Remember old CV public ID for deletion after successful save
    const oldCvPublicId = profile.cvPublicId;

    // Upload to Cloudinary using stream upload from buffer
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "portfolio/resume",
        resource_type: "raw",
        format: "pdf",
        use_filename: true,
        public_id: `sabarish_m_resume_${Date.now()}`,
        type: "upload",
        access_mode: "public",
      },
      async (error, result) => {
        if (error || !result) {
          console.error("Cloudinary upload error:", error);
          res.status(500).json({
            success: false,
            message: "Unable to upload CV. Please try again.",
          });
          return;
        }

        // Update profile with new CV data
        profile.cvUrl = result.secure_url;
        profile.cvPublicId = result.public_id;

        // Save to MongoDB
        const updatedProfile = await profile.save();

        // Delete old CV from Cloudinary if it existed
        if (oldCvPublicId) {
          cloudinary.uploader.destroy(oldCvPublicId, { resource_type: "raw" }, (destroyError) => {
            if (destroyError) {
              console.error("Error deleting old CV from Cloudinary:", destroyError);
            }
          });
        }

        // Return updated profile
        res.status(200).json({
          success: true,
          message: "CV uploaded successfully.",
          profile: updatedProfile,
        });
      }
    );

    // Convert buffer to stream and upload
    uploadStream.end(req.file.buffer);
  } catch (error) {
    console.error("Error uploading CV:", error);
    res.status(500).json({
      success: false,
      message: "Unable to upload CV. Please try again.",
    });
  }
}

export async function downloadProfileCv(req: Request, res: Response): Promise<void> {
  try {
    const pdfBuffer = await getCvPdfBuffer();

    if (!pdfBuffer) {
      res.status(404).json({
        success: false,
        message: "CV is not available yet.",
      });
      return;
    }

    // Set headers for download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="Sabarish-M-Resume.pdf"');
    res.setHeader("Content-Length", pdfBuffer.length);

    // Send the PDF bytes
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error in download CV endpoint:", error);
    res.status(500).json({
      success: false,
      message: "Unable to download CV. Please try again.",
    });
  }
}

export async function viewProfileCv(req: Request, res: Response): Promise<void> {
  try {
    // Get the singleton Profile document for logging
    const profile = await Profile.findOne();

    console.log("VIEW CV PROFILE:", profile?._id);
    console.log("VIEW CV URL:", profile?.cvUrl);

    const pdfBuffer = await getCvPdfBuffer();

    // Set headers for inline viewing
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'inline; filename="Sabarish-M-Resume.pdf"');
    res.setHeader("Content-Length", String(pdfBuffer.length));
    res.setHeader("Cache-Control", "no-store");

    // Send the PDF bytes
    res.send(pdfBuffer);
  } catch (error: any) {
    console.error("Error in view CV endpoint:", error);

    // Return specific error messages based on error type
    if (error.message === "PROFILE_NOT_FOUND" || error.message === "CV_URL_MISSING" || error.message === "CV_PUBLIC_ID_MISSING") {
      res.status(404).json({
        success: false,
        message: "CV is not available yet."
      });
      return;
    }

    if (error.message === "CLOUDINARY_ACCESS_DENIED") {
      res.status(502).json({
        success: false,
        message: "CV exists but storage denied access."
      });
      return;
    }

    if (error.message === "INVALID_PDF") {
      res.status(500).json({
        success: false,
        message: "Unable to process CV."
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Unable to process CV."
    });
  }
}
