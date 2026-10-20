const nodemailer = require("nodemailer");

// ========================================
// SMTP Configuration
// ========================================

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ========================================
// Helper: Escape HTML
// ========================================

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

// ========================================
// Send Contact Emails
// ========================================

const sendContactEmail = async (req, res) => {
  try {
    let { name, email, phone, course, message } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !course) {
      return res.status(400).json({
        success: false,
        message: "Name, email, phone and course are required.",
      });
    }

    // Clean input
    name = String(name).trim();
    email = String(email).trim().toLowerCase();
    phone = String(phone).trim();
    course = String(course).trim();
    message = String(message || "").trim();

    // Validate name
    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name.",
      });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email) || email.length > 254) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Validate phone
    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
    }

    // Validate message length
    if (message.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Message must not exceed 3000 characters.",
      });
    }

    // Check SMTP configuration
    if (
      !process.env.EMAIL_USER ||
      !process.env.EMAIL_PASS ||
      !process.env.RECEIVER_EMAIL
    ) {
      console.error("Email configuration is missing in .env");

      return res.status(500).json({
        success: false,
        message: "Email service is not configured.",
      });
    }

    // Verify SMTP connection and authentication
    await transporter.verify();

    // ========================================
    // EMAIL 1: Send Enquiry to Institute
    // ========================================

    const instituteMail = await transporter.sendMail({
      from: `"Kavita Shree Institute" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_EMAIL,
      replyTo: email,
      subject: `New Admission Enquiry - ${name}`,

      text: `
NEW ADMISSION ENQUIRY
=====================

Student Name: ${name}
Student Email: ${email}
Phone Number: ${phone}
Interested Course: ${course}

Message:
${message || "No additional message provided."}

----------------------------------------
Kavita Shree Institute Website
      `,

      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;color:#333;">
          <h2 style="color:#d97706;">New Admission Enquiry</h2>

          <p><strong>Student Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
          <p><strong>Interested Course:</strong> ${escapeHtml(course)}</p>

          <h3>Message</h3>
          <p style="white-space:pre-wrap;">${escapeHtml(
            message || "No additional message provided."
          )}</p>

          <hr />
          <p style="color:#777;font-size:12px;">
            Received through Kavita Shree Institute website.
          </p>
        </div>
      `,
    });

    console.log(
      "Institute email accepted by SMTP:",
      instituteMail.messageId
    );

    // ========================================
    // EMAIL 2: Confirmation to Student
    // ========================================

    let confirmationSent = false;

    try {
      const studentMail = await transporter.sendMail({
        from: `"Kavita Shree Institute" <${process.env.EMAIL_USER}>`,
        to: email,
        subject:
          "Your Enquiry Has Been Received - Kavita Shree Institute",

        text: `
Dear ${name},

Greetings from Kavita Shree Institute!

Thank you for contacting us and showing interest in our institute.

Your enquiry has been successfully submitted.

Enquiry Details:
Name: ${name}
Interested Course: ${course}

Our team will contact you shortly to assist you with your questions and provide further information.

Thank you for your interest in Kavita Shree Institute.

Best Regards,
Team Kavita Shree Institute

This is an automated confirmation email.
        `,

        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:25px;border:1px solid #eee;border-radius:12px;color:#333;">

            <h2 style="color:#d97706;">
              Kavita Shree Institute
            </h2>

            <p>Dear ${escapeHtml(name)},</p>

            <p>Greetings from Kavita Shree Institute!</p>

            <p>
              Thank you for contacting us and showing interest in our institute.
            </p>

            <div style="background:#fff7ed;padding:16px;border-radius:8px;">
              <h3 style="color:#c2410c;margin-top:0;">
                Enquiry Successfully Submitted!
              </h3>

              <p>
                We have received your enquiry successfully.
              </p>

              <p>
                <strong>Interested Course:</strong>
                ${escapeHtml(course)}
              </p>
            </div>

            <p>
              Our team will contact you shortly to assist you with your questions
              and provide further information.
            </p>

            <p>
              Thank you for your interest in Kavita Shree Institute.
            </p>

            <p>
              Best Regards,<br />
              <strong>Team Kavita Shree Institute</strong>
            </p>

            <hr />

            <p style="font-size:12px;color:#777;">
              This is an automated confirmation email.
            </p>
          </div>
        `,
      });

      confirmationSent = true;

      console.log(
        "Student confirmation email accepted by SMTP:",
        studentMail.messageId
      );

      console.log("Confirmation recipient:", email);
    } catch (confirmationError) {
      console.error(
        "Student confirmation email failed:",
        confirmationError.message
      );
    }

    // ========================================
    // Final Response
    // ========================================

    if (confirmationSent) {
      return res.status(200).json({
        success: true,
        confirmationSent: true,
        message:
          "Your enquiry has been submitted successfully. A confirmation email has been sent to your email address.",
      });
    }

    return res.status(200).json({
      success: true,
      confirmationSent: false,
      message:
        "Your enquiry reached the institute's email service, but the confirmation email could not be sent. Please check your email address and try again later.",
    });
  } catch (error) {
    console.error("Contact email error:", error.message);

    return res.status(500).json({
      success: false,
      message:
        "Unable to process your enquiry right now. Please try again later.",
    });
  }
};

module.exports = { sendContactEmail };