// equationSolver.js
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

// ========== Utility Functions ==========
function sanitizeGeminiSnippet(raw) {
  if (!raw) return "";
  let s = String(raw);

  // Remove Markdown code fences and language hints
  s = s.replace(/```[a-zA-Z]*/g, "");
  s = s.replace(/```/g, "");
  s = s.replace(/^\uFEFF/, "").replace(/\r/g, "");

  return s.trim();
}

function indentSnippet(snippet, spaces = 8) {
  const pad = " ".repeat(spaces);
  return snippet
    .split("\n")
    .map(line => {
      const trimmedLine = line.trimStart();
      return trimmedLine.length > 0 ? pad + trimmedLine : "";
    })
    .filter(line => line.length > 0)
    .join("\n");
}

function buildManimTemplate(stepsCodeIndented) {
  return `
from manim import *
import numpy as np

class GeneratedScene(Scene):
    def construct(self):
        # ---- Canvas Setup ----
        self.camera.background_color = "#1a1a2e"
        
        # Configuration for page management
        max_steps_per_page = 7
        current_page_steps = []
        page_number = 1
        
        # Title setup
        title = Tex("Step-by-Step Solution", color="#00d9ff", font_size=28)
        title.to_edge(UP, buff=0.3)
        
        # Show title
        self.play(Write(title), run_time=1.0)
        self.wait(0.2)

        # === GENERATED STEPS ===
        all_steps = []
${stepsCodeIndented}

        # ---- Process steps with page management ----
        for i, step in enumerate(all_steps):
            # Page overflow logic
            if len(current_page_steps) >= max_steps_per_page:
                if current_page_steps:
                    self.play(*[FadeOut(mob, shift=UP*0.3) for mob in current_page_steps], run_time=0.5)
                page_number += 1
                page_text = Tex(f"Page {page_number}", color=GRAY, font_size=16)
                page_text.next_to(title, DOWN, buff=0.1)
                self.play(FadeIn(page_text), run_time=0.3)
                self.wait(0.1)
                self.play(FadeOut(page_text), run_time=0.3)
                current_page_steps = []

            # Positioning logic
            if len(current_page_steps) == 0:
                step.to_edge(UP, buff=0.8)
            else:
                step.next_to(current_page_steps[-1], DOWN, buff=0.4)

            # Center all content horizontally
            if isinstance(step, Tex):
                step.move_to(step.get_center())
            elif isinstance(step, MathTex):
                step.move_to(step.get_center())
            elif hasattr(step, 'move_to'):
                step.move_to(step.get_center())

            # Scale if too wide
            if step.width > 10:
                step.scale_to_fit_width(10)

            # Animate entrance
            if i % 3 == 0:
                self.play(FadeIn(step, shift=0.1*DOWN), run_time=0.5)
            elif i % 3 == 1:
                self.play(Write(step), run_time=0.6)
            else:
                self.play(DrawBorderThenFill(step), run_time=0.5)

            current_page_steps.append(step)
            self.wait(0.2)

        # Highlight final answer
        final_answer = self.find_final_answer(current_page_steps)
        if final_answer:
            highlight = SurroundingRectangle(final_answer, color=GREEN, stroke_width=3, buff=0.1)
            self.play(Create(highlight), final_answer.animate.set_color(GREEN), run_time=0.8)
            self.wait(0.8)

        self.wait(1.5)

    def find_final_answer(self, steps):
        for step in reversed(steps):
            if isinstance(step, (Tex, MathTex)):
                if hasattr(step, 'tex_string') and "FINAL ANSWER" in step.tex_string:
                    return step
                if hasattr(step, 'tex_strings') and any("FINAL ANSWER" in s for s in step.tex_strings):
                    return step
        return None
`.trimStart();
}

// ========== Main Functions ==========

// Enhanced equation solving with better structure
async function solveEquationService(imagePath, mimeType, desc = "") {
  try {
    if (!genAI) throw new Error("Gemini not available");
    if (!fs.existsSync(imagePath)) throw new Error("No image uploaded");

    const imgBuffer = fs.readFileSync(imagePath);
    const imgBase64 = imgBuffer.toString("base64");

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are an expert math tutor creating step-by-step solutions for video explanations.
Analyze the uploaded image and solve the exact problem shown with CRYSTAL CLEAR steps.

CRITICAL FORMATTING RULES:
1. Each step must be on its own line
2. Start each step with a clear label: "GIVEN:", "STEP 1:", "STEP 2:", etc.
3. Use proper LaTeX formatting: \\( x^2 + 5x - 6 = 0 \\) for inline math
4. For display equations, use: \\[ x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a} \\]
5. Break complex steps into smaller sub-steps if needed
6. Always include a verification step
7. End with "FINAL ANSWER:" followed by the complete solution
8. Include detailed explanations for each transformation
9. Add reasoning for each step taken
10. Include diagrammatic explanations where appropriate (e.g., number lines, graphs, geometric representations)
11. For diagrams, describe them clearly so they can be visualized
12. Use visual metaphors and analogies to explain concepts
13. Include real-world applications when relevant

SOLUTION STRUCTURE:
- Identify the problem type clearly
- Show all algebraic manipulations
- Explain each transformation in detail
- Include visual/diagrammatic explanations with clear descriptions
- Verify the solution works
- State the final answer prominently

VISUALIZATION INSTRUCTIONS:
- For geometry problems: Describe shapes, angles, and measurements clearly
- For algebra: Show number lines, coordinate planes, or function graphs
- For word problems: Create visual representations of the scenario
- For calculus: Show graphs with tangent lines, areas under curves
- For statistics: Describe charts, distributions, or data representations

Make every step clear enough that a student can follow along easily.

Additional context: "${desc}"`;

    const result = await model.generateContent({
      contents: [{
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: imgBase64,
            }
          }
        ]
      }]
    });

    const solution = result.response.text().trim();
    fs.unlinkSync(imagePath);
    return { solution };
  } catch (err) {
    console.error("Equation solving error:", err);
    throw new Error("Failed to analyze equation image.");
  }
}

// Enhanced video generation with multi-page support
async function videoGenerationService(solution) {
  try {
    if (!solution) throw new Error("No solution text provided");
    if (!genAI) throw new Error("Gemini API not configured. Please check GEMINI_API_KEY environment variable.");

    console.log("Starting video generation...");
    console.log("Solution length:", solution.length);

    let rawSnippet;
    let enhancedScript;

    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: {
          maxOutputTokens: 2048,
          temperature: 0.1,
        }
      });

      // Enhanced code generation prompt
      const formatPrompt = `
You will generate Python code that creates Manim objects and adds them to a list called 'all_steps'.
Each line should be: all_steps.append(Tex(r"text")) or all_steps.append(MathTex(r"equation")) or all_steps.append(CustomMobject())

STRICT RULES:
1. Use all_steps.append() to add each step
2. Use Tex(r"...") for explanatory text (will be centered)
3. Use MathTex(r"...") for mathematical equations (will be centered)
4. For diagrams, use custom Mobjects like NumberLine(), Axes(), Circle(), Triangle(), Rectangle(), etc.
5. Keep each step concise and readable
6. NO Scene classes, NO self.play(), NO positioning
7. Each step should be one clear concept or equation
8. Escape backslashes properly (use double backslashes)
9. Do NOT use any special characters that might break Python strings
10. Make sure equations are properly formatted with correct LaTeX syntax
11. Make sure the final answer is clearly marked with "FINAL ANSWER:"
12. Include detailed explanations for each step
13. Break complex steps into smaller, understandable parts
14. Include diagrammatic visualizations where appropriate with proper Manim objects
15. For diagrams, create appropriate Manim Mobjects that represent the concept visually
16. Use proper Manim syntax - DO NOT use height/width parameters for Triangle

DIAGRAM CREATION GUIDELINES:
- For Pythagorean theorem: Create right triangles using Triangle() then scale with .scale()
- For geometry: Use Polygon(), Circle(), Rectangle() with proper dimensions
- For graphs: Use Axes() with plotted functions
- For number lines: Use NumberLine() with appropriate ranges
- For 3D concepts: Use appropriate 3D Mobjects
- For word problems: Create visual representations of the scenario
- Always label important parts of diagrams
- Use colors to differentiate elements when helpful
- Use .scale(factor) to resize objects
- Use .stretch(width_factor, height_factor) to adjust proportions
- Use VGroup() to group related elements together

SOLUTION TO CONVERT:
${solution}

Generate ONLY the append lines, like:
all_steps.append(Tex(r"STEP 1: Simplify the equation. We start by evaluating the exponent."))
all_steps.append(MathTex(r"2^2 = 4"))
all_steps.append(MathTex(r"4(x+3) + 9 - 5 = 32"))
all_steps.append(VGroup(
    Triangle(color=BLUE).scale(1.5),
    Tex(r"a", color=RED).next_to(Triangle(), LEFT, buff=0.1),
    Tex(r"b", color=GREEN).next_to(Triangle(), RIGHT, buff=0.1),
    Tex(r"c", color=YELLOW).next_to(Triangle(), DOWN, buff=0.1)
))  # Example diagram for Pythagorean theorem

Return ONLY the Python code lines:`;

      console.log("Making first API call to generate code...");
      const resp = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: formatPrompt }] }]
      });
      rawSnippet = resp.response.text();
      console.log("First API call successful, generated snippet length:", rawSnippet.length);

    } catch (apiError) {
      console.error("API Error details:", apiError);
      
      // Fallback: Generate code without AI
      console.log("API failed, using fallback code generation...");
      rawSnippet = generateFallbackCode(solution);
    }

    // Clean and process the snippet
    const cleanedSnippet = sanitizeGeminiSnippet(rawSnippet);
    const stepsIndented = indentSnippet(cleanedSnippet, 8);
    const manimScript = buildManimTemplate(stepsIndented);

    try {
      // Try to enhance the script with AI
      console.log("Making second API call to enhance script...");
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: {
          maxOutputTokens: 4096,
          temperature: 0.1,
        }
      });

      // Final enhancement for video quality
      const enhancePrompt = `
Improve this Manim script for maximum clarity and visual appeal:

REQUIREMENTS:
1. ALL content (explanations and equations) must be centered horizontally
2. Include comprehensive diagrammatic visualizations where appropriate
3. Use Tex for text, MathTex for math, and custom Mobjects for diagrams
4. Ensure all content is visible and centered in the frame
5. Make sure equations are properly formatted
6. Keep all mathematical notation correct and readable
7. Return the complete Python file ready for execution
8. DO NOT change the structure of the template
9. Preserve all animation logic and page management
10. Make sure the script is syntactically correct Python
11. All text should be centered horizontally and positioned properly vertically
12. Use consistent spacing between elements
13. Ensure no content goes outside the visible area
14. Align all text properly with proper indentation
15. Ensure equations are displayed correctly with proper spacing
16. Make sure the final answer is clearly highlighted
17. Increase spacing between elements to prevent overlap
18. Ensure each step appears clearly without overlapping previous steps
19. Fix the find_final_answer method to properly detect final answers
20. Make sure the script handles both Tex and MathTex objects correctly
21. Increase steps per page from 5 to 7
22. Reduce vertical spacing between elements
23. Add more detailed explanations for each step
24. Include reasoning for each mathematical transformation
25. Ensure diagrams are properly sized and positioned
26. Make sure custom Mobjects (diagrams) are properly integrated
27. Add proper imports for any additional Manim features used
28. Ensure all diagrams are visually appealing and educational
29. Use appropriate colors and styling for better visualization
30. Make sure diagrams are properly labeled and annotated
31. Ensure smooth transitions between steps
32. Optimize animation timing for better flow
33. USE ONLY VALID MANIM SYNTAX - NO height/width parameters for Triangle
34. Use .scale() method to resize Triangle and other objects
35. Use proper positioning methods like .next_to(), .move_to(), etc.

Here's the current script:
${manimScript}

Return the complete, improved Python file:`;

      const enhancedResp = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: enhancePrompt }] }]
      });
      enhancedScript = sanitizeGeminiSnippet(enhancedResp.response.text());
      console.log("Second API call successful");

    } catch (enhanceError) {
      console.log("Enhancement API call failed, using base script:", enhanceError.message);
      enhancedScript = manimScript; // Use the base script
    }

    // Ensure the script is properly formatted
    if (!enhancedScript.includes("from manim import *")) {
      enhancedScript = manimScript; // fallback to template version
      console.log("Using template fallback script");
    }

    // Save the enhanced script
    const scriptPath = path.join(__dirname, "GeneratedScene.py");
    fs.writeFileSync(scriptPath, enhancedScript, "utf8");
    console.log("Script saved to:", scriptPath);

    // Prepare output directory
    const mediaDir = path.join(__dirname, "public");
    const videoDir = path.join(mediaDir, "videos");
    if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });
    console.log("Media directory prepared:", mediaDir);

    // Run Manim with high quality settings and extended timeout
    console.log("Starting Manim rendering...");
    return new Promise((resolve, reject) => {
      exec(
        `manim render "${scriptPath}" GeneratedScene -pqh --format=mp4 --media_dir "${mediaDir}"`,
        { timeout: 300000 }, // Increased timeout to 5 minutes (300000ms)
        (err, stdout, stderr) => {
          console.log("Manim completed");
          console.log("Manim stdout:", stdout);
          if (err) console.error("Manim error:", err);
          if (stderr) console.error("Manim stderr:", stderr);

          // Look for generated video file
          const candidates = [
            "/videos/GeneratedScene/1080p60/GeneratedScene.mp4",
            "/videos/GeneratedScene/720p30/GeneratedScene.mp4",
            "/videos/GeneratedScene/480p15/GeneratedScene.mp4",
          ];

          let foundUrl = null;
          for (const rel of candidates) {
            const p = path.join(mediaDir, rel);
            console.log("Checking for video at:", p);
            if (fs.existsSync(p)) {
              foundUrl = rel;
              console.log("Found video at:", foundUrl);
              break;
            }
          }

          if (foundUrl) {
            resolve({ 
              videoUrl: foundUrl,
              message: "Video generated successfully with proper spacing",
              usedFallback: !genAI
            });
          } else {
            reject({
              error: "Video generation failed - no output file found",
              details: (stderr || err || "").toString(),
              generatedCode: enhancedScript,
              stdout: stdout
            });
          }
        }
      );
    });
  } catch (error) {
    console.error("Video generation error:", error);
    console.error("Error stack:", error.stack);
    throw new Error("Internal server error during video generation: " + error.message);
  }
}

// Fallback code generation function
function generateFallbackCode(solution) {
  console.log("Generating fallback code from solution...");
  
  const lines = solution.split('\n').filter(line => line.trim());
  let code = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Detect if line contains math (has =, +, -, *, /, ^, parentheses, etc.)
    const hasMath = /[=+\-*/^()[\]{}\\]|\d+|x|y|z/i.test(line);
    const hasLatex = /\\[a-zA-Z]+|\$|\\[()[\]{}]/.test(line);
    
    if (hasMath || hasLatex || line.includes('=')) {
      // Treat as math equation
      const cleanMath = line
        .replace(/["""'']/g, '')
        .replace(/\\/g, '\\\\')
        .replace(/\$(.*?)\$/g, '$1');
      code += `        all_steps.append(MathTex(r"${cleanMath}"))\n`;
    } else {
      // Treat as explanatory text
      const cleanText = line
        .replace(/["""'']/g, '')
        .replace(/\\/g, '\\\\');
      code += `        all_steps.append(Tex(r"${cleanText}"))\n`;
    }
  }
  
  return code;
}

module.exports = {
  solveEquationService,
  videoGenerationService
};