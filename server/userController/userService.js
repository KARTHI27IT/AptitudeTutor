// userService.js
const { solveEquationService, videoGenerationService } = require("./equationSolver");

// Solve Equation Service
async function solveEquationServiceWrapper(imagePath, mimeType, desc) {
  try {
    const result = await solveEquationService(imagePath, mimeType, desc);
    return { status: true, solution: result.solution };
  } catch (error) {
    throw new Error("Service Error: " + error.message);
  }
}

// Video Generation Service
async function videoGenerationServiceWrapper(solution) {
  try {
    const result = await videoGenerationService(solution);
    return { 
      status: true, 
      videoUrl: result.videoUrl, 
      message: result.message 
    };
  } catch (error) {
    throw new Error("Service Error: " + error.message);
  }
}

module.exports = {
  solveEquationService: solveEquationServiceWrapper,
  videoGenerationService: videoGenerationServiceWrapper
};