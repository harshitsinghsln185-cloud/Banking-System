const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const accountController = require("../controller/account.controller") 


const router = express.Router();

/*
*-Post /api/accounts/
*-Create a new accout 
*-Protected route
*/

router.post("/",authMiddleware.authMiddleware,accountController.createAccountController);

//  Get /Api/accounts
//  Get all account of the length loogedin
//   protected Route

router.post("/",authMiddleware.authMiddleware,accountController.getUserAccountsController)

//  GET /api/accounts/balance/:accountId

router.get("/balance/:accountId",authMiddleware.authMiddleware,accountController.getAccountBalanceController)

module.exports = router;