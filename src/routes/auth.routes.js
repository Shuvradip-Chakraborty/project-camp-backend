import { Router } from "express";
import { changeCurrentPassword, forgotPasswordRequest, getCurrentUser, logoutUser, refreshAccessToken, registerUser, resendEmailVerification, resetForgotPassword, verifyEmail } from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  userRegisterValidator,
  userLoginValidator,
  userResetForgotPasswordValidator,
  userChangeCurrentPasswordValidator,
  userForgotPasswordValidator,
} from "../validators/index.js";
import { login } from "../controllers/auth.controllers.js";
import {verifyJWT} from "../middlewares/auth.middleware.js"

const router = Router();

//first userRegisterValidator works and collects the error and checks then it goes on valition to validate, if there's any error throw the error otherwise goes to next validator

//unsecure route 
router.route("/register").post(userRegisterValidator(),validate, registerUser);

//route for login
router.route("/login").post(userLoginValidator(),
validate, login);

//route for verify email
router.route("/verify-email/:verificationToken").get(verifyEmail)

//route for refresh token..
router.route("/refresh-token").post(refreshAccessToken)

//router for forgot password..
router.route("/forgot-password").post(userForgotPasswordValidator(), validate, forgotPasswordRequest)

//router for reset password..
router
  .route("/reset-password/:resetToken")
  .post(userResetForgotPasswordValidator(), validate, resetForgotPassword)

  //(secure route)
  //route for logout..
router.route("/logout")
  .post(verifyJWT, logoutUser);

  //route for current user..
router.route("/current-user").post(verifyJWT, getCurrentUser)

//route for change password..
router.route("/change-password").post(verifyJWT, userChangeCurrentPasswordValidator(), validate, changeCurrentPassword)

//route for resendEmailVerification...
router.route("/resend-email-verification").post(verifyJWT, resendEmailVerification)


export default router;
