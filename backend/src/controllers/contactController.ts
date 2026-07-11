import { Request, Response } from "express";
import { Resend } from "resend";

// Initialize Resend with API key from environment
const resend = new Resend(process.env.RESEND_API_KEY);

// Rate limiting storage (in-memory for simplicity)
const contactSubmissions = new Map<string, number[]>();

// Helper function to escape HTML to prevent XSS
function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Helper function to validate email format
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Helper function to check rate limit
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const fifteenMinutes = 15 * 60 * 1000;
  const maxSubmissions = 5;

  const submissions = contactSubmissions.get(ip) || [];

  // Filter out submissions older than 15 minutes
  const recentSubmissions = submissions.filter((timestamp) => now - timestamp < fifteenMinutes);

  if (recentSubmissions.length >= maxSubmissions) {
    return false;
  }

  // Add current submission
  recentSubmissions.push(now);
  contactSubmissions.set(ip, recentSubmissions);

  return true;
}

export async function sendContactMessage(req: Request, res: Response): Promise<void> {
  try {
    // Check honeypot field for spam protection
    if (req.body.honeypot && req.body.honeypot !== "") {
      // Silently return success to avoid alerting spammers
      res.status(200).json({
        success: true,
        message: "Message sent successfully",
      });
      return;
    }

    // Get client IP for rate limiting
    const ip = req.ip || req.connection.remoteAddress || "unknown";

    // Check rate limit
    if (!checkRateLimit(ip)) {
      res.status(429).json({
        success: false,
        message: "Too many messages. Please try again later.",
      });
      return;
    }

    // Extract and validate form fields
    const { name, email, subject, message } = req.body;

    // Trim all fields
    const trimmedName = name?.trim() || "";
    const trimmedEmail = email?.trim() || "";
    const trimmedSubject = subject?.trim() || "";
    const trimmedMessage = message?.trim() || "";

    // Validate required fields
    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
      res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
      return;
    }

    // Validate field lengths
    if (trimmedName.length > 100) {
      res.status(400).json({
        success: false,
        message: "Name must be less than 100 characters.",
      });
      return;
    }

    if (trimmedEmail.length > 254) {
      res.status(400).json({
        success: false,
        message: "Email must be less than 254 characters.",
      });
      return;
    }

    if (trimmedSubject.length > 200) {
      res.status(400).json({
        success: false,
        message: "Subject must be less than 200 characters.",
      });
      return;
    }

    if (trimmedMessage.length > 5000) {
      res.status(400).json({
        success: false,
        message: "Message must be less than 5000 characters.",
      });
      return;
    }

    // Validate email format
    if (!isValidEmail(trimmedEmail)) {
      res.status(400).json({
        success: false,
        message: "Invalid email address.",
      });
      return;
    }

    // Get environment variables
    const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL;
    const fromEmail = process.env.CONTACT_FROM_EMAIL;

    if (!receiverEmail || !fromEmail) {
      console.error("Missing email configuration: CONTACT_RECEIVER_EMAIL or CONTACT_FROM_EMAIL");
      res.status(500).json({
        success: false,
        message: "Unable to send your message right now. Please try again.",
      });
      return;
    }

    // Escape HTML in user input
    const escapedName = escapeHtml(trimmedName);
    const escapedEmail = escapeHtml(trimmedEmail);
    const escapedSubject = escapeHtml(trimmedSubject);
    const escapedMessage = escapeHtml(trimmedMessage);

    // Format submission date
    const submissionDate = new Date().toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    });

    // Create email HTML content
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .container {
            background-color: #f9f9f9;
            border: 1px solid #ddd;
            border-radius: 5px;
            padding: 20px;
          }
          h1 {
            color: #333;
            border-bottom: 2px solid #3b82f6;
            padding-bottom: 10px;
          }
          .field {
            margin-bottom: 15px;
          }
          .label {
            font-weight: bold;
            color: #555;
          }
          .value {
            margin-top: 5px;
            padding: 10px;
            background-color: #fff;
            border: 1px solid #eee;
            border-radius: 3px;
          }
          .message {
            white-space: pre-wrap;
          }
          .footer {
            margin-top: 20px;
            padding-top: 10px;
            border-top: 1px solid #ddd;
            font-size: 12px;
            color: #777;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>NEW PORTFOLIO MESSAGE</h1>
          
          <div class="field">
            <div class="label">Name:</div>
            <div class="value">${escapedName}</div>
          </div>
          
          <div class="field">
            <div class="label">Email:</div>
            <div class="value">${escapedEmail}</div>
          </div>
          
          <div class="field">
            <div class="label">Subject:</div>
            <div class="value">${escapedSubject}</div>
          </div>
          
          <div class="field">
            <div class="label">Message:</div>
            <div class="value message">${escapedMessage}</div>
          </div>
          
          <div class="footer">
            Submitted on: ${submissionDate}
          </div>
        </div>
      </body>
      </html>
    `;

    // Create plain text version
    const textContent = `
NEW PORTFOLIO MESSAGE

Name: ${trimmedName}
Email: ${trimmedEmail}
Subject: ${trimmedSubject}

Message:
${trimmedMessage}

Submitted on: ${submissionDate}
    `;

    // Send email using Resend
    const emailSubject = `Portfolio Contact: ${trimmedSubject}`;

    const emailData = {
      from: fromEmail,
      to: receiverEmail,
      subject: emailSubject,
      html: htmlContent,
      text: textContent,
      replyTo: trimmedEmail,
    };

    const result = await resend.emails.send(emailData);

    console.log("Email sent successfully:", result);

    res.status(200).json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("Error sending contact email:", error);
    res.status(500).json({
      success: false,
      message: "Unable to send your message right now. Please try again.",
    });
  }
}
