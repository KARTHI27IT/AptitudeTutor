// userController.js
const userService = require("./userService");

// Solve Equation Controller
var solveEquation = async (req, res) => {
  try {
    // Validate request
    if (!req.file) {
      return res.status(400).json({ status: false, message: "No image uploaded" });
    }

    // Extract data from request
    const imagePath = req.file.path;
    const mimeType = req.file.mimetype;
    const desc = req.body.desc || "";

    // Call service
    const result = await userService.solveEquationService(imagePath, mimeType, desc);
    
    res.status(200).json({ status: true, solution: result.solution });
  } catch (error) {
    console.error("Controller Error:", error);
    res.status(500).json({ status: false, message: "Error: " + error.message });
  }
};

// Generate Video Controller
var videoGeneration = async (req, res) => {
  try {
    // Validate request
    if (!req.body.solution) {
      return res.status(400).json({ status: false, message: "No solution provided" });
    }

    // Extract data from request
    const { solution } = req.body;

    // Call service
    const result = await userService.videoGenerationService(solution);
    
    res.status(200).json({ 
      status: true, 
      videoUrl: result.videoUrl, 
      message: result.message 
    });
  } catch (error) {
    console.error("Controller Error:", error);
    res.status(500).json({ status: false, message: "Error: " + error.message });
  }
};

module.exports = {
  solveEquation,
  videoGeneration
};