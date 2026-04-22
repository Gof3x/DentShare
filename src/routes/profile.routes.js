const express = require("express");

const authMiddleware = require("../middlewares/auth");
const { getProfilePublico, updateProfile } = require("../controllers/profile.controller");

const router = express.Router();

router.get("/:userId", getProfilePublico);
router.put("/:userId", authMiddleware, updateProfile);

module.exports = router;
