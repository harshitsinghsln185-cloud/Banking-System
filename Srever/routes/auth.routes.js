const express = require("express");

const authController = require("../controller/auth.controller")
const router =express.Router();

/* post/api/auth/resister */

router.post("/register",authController.userRegisterController)

/*Post /api/auth/login */
router.post("/login",authController.userLoginController)

// Logout api

router.post("/logout",authController.userLogoutController)

module.exports = router;