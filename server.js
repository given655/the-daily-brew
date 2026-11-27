
// ========================================
// THE DAILY BREW - BACKEND SERVER
// ========================================

require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

// ========================================
// MIDDLEWARE
// ========================================

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(express.static(__dirname));

// ========================================
// HOME PAGE
// ========================================

app.get("/", (req, res) => {

    res.sendFile(path.join(__dirname, "index.html"));

});

// ========================================
// CONTACT FORM
// ========================================

app.post("/send-message", async (req, res) => {

    try {

        const { name, email, subject, message } = req.body;

        // Check required fields

        if (!name || !email || !subject || !message) {

            return res.status(400).json({

                success: false,

                message: "Please complete all fields."

            });

        }

        // Check email configuration

        if (
            !process.env.EMAIL_USER ||
            !process.env.EMAIL_APP_PASSWORD
        ) {

            return res.status(500).json({

                success: false,

                message: "Email service is not configured."

            });

        }

        // Create Gmail transporter

        const transporter = nodemailer.createTransport({

            service: "gmail",

            auth: {

                user: process.env.EMAIL_USER,

                pass: process.env.EMAIL_APP_PASSWORD

            }

        });

        // Send email

        await transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: process.env.EMAIL_USER,

            replyTo: email,

            subject: "The Daily Brew: " + subject,

            text: `
THE DAILY BREW - NEW CONTACT MESSAGE

Customer Name: ${name}

Customer Email: ${email}

Subject: ${subject}

Message:
${message}

--------------------------------
The Daily Brew Website
            `

        });

        console.log("New contact message received from:", email);

        return res.status(200).json({

            success: true,

            message: "Thank you, " + name +
                "! Your message has been sent successfully."

        });

    } catch (error) {

        console.error("EMAIL ERROR:", error);

        return res.status(500).json({

            success: false,

            message: "Unable to send your message. Please try again."

        });

    }

});

// ========================================
// START SERVER
// ========================================

app.listen(PORT, () => {

    console.log("------------------------------------");

    console.log("THE DAILY BREW");

    console.log("Website server is running!");

    console.log("http://localhost:" + PORT);

    console.log("------------------------------------");

});
