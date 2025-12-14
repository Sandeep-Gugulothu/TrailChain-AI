export default async function handler(req, res) {
  res.status(200).json({
    message: "TrialChain AI - CDC + Multi-Agent System",
    status: "Running on Vercel",
    features: [
      "CDC System with Provenance Tracking",
      "3 AI Agents (Data Guardian, Insight Analyst, Clinical Coordinator)",
      "Advanced Analytics & Predictions",
      "Real Clinical Trial Data Processing"
    ],
    demo: "Visit /api/demo to see this API response"
  });
}