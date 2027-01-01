export const APP_NAME = "DentalBot";

export const APP_DESCRIPTION =
  "An AI chatbot for your dental clinic's website. It answers patients' questions from your own documents, day and night.";

// Shown in the hero and on the link preview image.
export const LANDING_HEADLINE = "Your patients' questions, answered day and night";

// Server only: Vercel sets this variable, and the browser can't read it.
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
