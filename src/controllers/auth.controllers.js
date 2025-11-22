import { User } from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import {
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
  sendEmail,
} from "../utils/mail.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";



//generation of access and refresh token for new user..
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAcessToken();
    const refreshToken = user.generateRefreshToken();
    //here after accessing the refresh token,we save it to DB.
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating access token.",
    );
  }
};

//FOR REGISTERING A USER..
const registerUser = asyncHandler(async (req, res) => {
  const { email, username, password, role } = req.body; //received the data from the postman

  //checks in DB whether the user is present in the DB or not??
  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });

  if (existedUser) {
    throw new ApiError(409, "User with email or username already exists", []);
  }

  ///now if there's no existed user present now to add the new user
  const user = await User.create({
    //"User" is a mongoose model
    email,
    password,
    username,
    isEmailVerified: false,
  });
  //generation of temporary token..
  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();
  //here the emailverificationToken and expiry handled
  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  //sending email to the user
  await sendEmail({
    email: user?.email,
    subject: "Please verify you email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  //by doing this we don't want to send this info to the user back, so by giving -, it means removing it
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering a user");
  }

  return res
    .status(201)
    .json(
      new ApiResponse(
        200,
        { user: createdUser },
        "User registered successfully and verification email has been sent on your email.",
      ),
    );
});

///FOR LOGIN A USER..
const login = asyncHandler(async (req, res) => {
  const { email, password, username } = req.body;

  ///assures for login a user email is required.
  if (!email) {
    throw new ApiError("Email is required.");
  }
  //find a user..
  const user = await User.findOne({ email });
  //if user not found throw error
  if (!user) {
    throw new ApiError(400, "User does not exists.");
  }
  //now chechks password.
  const isPasswordValid = await user.isPasswordCorrect(password);
  //if password is invalid
  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid credentials");
  }

  //now generate tokens..
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id,
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );

  //setting the cookie options
  const options = {
    httpOnly: true, //cookie can't be accessed by the Js browser
    secure: true, //The cookie will only be sent over HTTPS connections, not HTTP.
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully.",
      ),
    );
});

//FOR LOGOUT A USER..
const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: "",
      },
    },
    {
      new: true,
    },
  );

  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"));
});

//FOR CURRENT-USER..
const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully."));
});

//FOR VERIFY EMAIL..
const verifyEmail = asyncHandler(async (req, res) => {
  const { verificationToken } = req.params;

  if (!verificationToken) {
    throw new ApiError(400, "Email Verification token is missing.");
  }

  let hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, "Token is invalid or expired.");
  }

  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;

  user.isEmailVerified = true;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        isEmailVerified: true,
      },
      "Email is verified.",
    ),
  );
});

//RESEND EMAIL VERIFICATION..
const resendEmailVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user?._id);
  //if user is not exists..
  if (!user) {
    throw new ApiError(404, "User doesn't exist");
  }
  //if user is already verified...
  if (user.isEmailVerified) {
    throw new ApiError(409, "Email is already verified.");
  }

  ///now again send the email..with the same process..
  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();
  //here the emailverificationToken and expiry handled
  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false }); //save them in DB

  //sending email to the user
  await sendEmail({
    email: user?.email,
    subject: "Please verify you email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Mail has been sent to your email ID"));
});

//FOR REFRESH TOKEN..
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized access");
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );

    const user = await User.findById(decodedToken?._id);

    if (!user) {
      throw new ApiError(401, "Invalid Refresh token.");
    }

    if (incomingRefreshToken !== user?.refreshToken) {
      throw new ApiError(401, "Refresh token is expired.");
    }

    const options = {
      httpOnly: true,
      secure: true,
    };

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(user._id);

    user.refreshToken = newRefreshToken;
    await user.save();

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken: newRefreshToken },
          "Access token refreshed.",
        ),
      );
  } catch (error) {
    throw new ApiError(401, "Invalid refresh token.");
  }
});

//FORGET PASSWORD request..
const forgotPasswordRequest = asyncHandler(async (req, res) => {
  //first accesss the email..
  const { email } = req.body;

  //now find the user..
  const user = await User.findOne({ email });
  //if no user find
  if (!user) {
    throw new ApiError(404, "User doesn't exists.");
  }

  //if useer is there, then generate temp token..
  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken(); //hashed token & tokenExpiry goes to DB
  //ushashedtoken given to the mail

  user.forgotPasswordToken = hashedToken;
  user.forgotPasswordExpiry = tokenExpiry;

  await user.save({ validateBeforeSave: false }); //save user..

  //now send user an email
  await sendEmail({
    email: user?.email,
    subject: "Password reset request",
    mailgenContent: forgotPasswordMailgenContent(
      user.username,
      `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`,
    ),
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Password reset mail has been sent on your email id",
      ),
    );
});

//RESET FORGOT PASSWORD..
const resetForgotPassword = asyncHandler(async (req, res) => {
  const { resetToken } = req.params; //from the url
  const { newPassword } = req.body;

  //resetToken is unhashed so we need to hashed it.
  let hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  //finding the  user..
  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(489, "Token is invalid or expired.");
  }
  //if user is there, then forget these two fields
  user.forgotPasswordExpiry = undefined;
  user.forgotPasswordToken = undefined;

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully."));
});

//CHANGE PASSWORD
const changeCurrentPassword = asyncHandler( async(req, res) => {
  const {oldPassword, newPassword} = req.body

  const user = await User.findById(req.user?._id);

  const isPasswordValid = await user.isPasswordCorrect(oldPassword)

  if(!isPasswordValid){
    throw new ApiError(400, "Invalid old Password.")
  }

  user.password = newPassword
  await user.save({validateBeforeSave: false})

 return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "Password changed successfully."
        )
      )

})

export {
  registerUser,
  login,
  logoutUser,
  getCurrentUser,
  verifyEmail,
  resendEmailVerification,
  refreshAccessToken,
  forgotPasswordRequest,
  resetForgotPassword,
  changeCurrentPassword,
};
