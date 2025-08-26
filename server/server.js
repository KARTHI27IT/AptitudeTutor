// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const app = express();

app.use(cors());
app.use(express.json());
const upload = multer({ dest: "uploads/" });
const PORT = process.env.PORT || 4000;

app.use(express.static("public"));

const userController = require('./userController/userController');

app.post("/solve-equation", upload.single("image"), userController.solveEquation);
app.post("/generate-video", userController.videoGeneration);

app.listen(PORT, () => console.log(`🚀 Enhanced Math Server running on port ${PORT}`));