import { apiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { apiResponse } from "../utils/apiResponse.js";
import { Subscription } from "../models/subscription.model.js";
import mongoose from "mongoose";


const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;

        await user.save({ validateBeforeSave: false });
        return { accessToken, refreshToken };

    } catch (error) {
        throw new apiError(500, "Something went wrong while generating token");
    }
}

const registerUser = asyncHandler(async (req, res) => {
    /*
        1. get user details from the client side
        2. validation check whether fields are empty or not
        3. Check is user exists
        4. Check for image upload, avatar on cloudinary (required ✅)
        5. create a user object
        6. remove password and refresh token from response
        7. check user created or not
        8. return response
    */
    const { fullName, email, userName, password } = req.body;

    // console.log("Request body:", {fullName, email, userName, password});

    if (
        [fullName, email, userName, password].some(
            (field) => {
                return !field || field.trim() === "";
            }
        )
    ) {
        throw new apiError(400, "All fields are required");
    }

    const existedUser = await User.findOne(
        {
            $or: [{ userName }, { email }]
        }
    )

    if (existedUser) {
        throw new apiError(409, "userName or email already exists");
    }

    const avatarLocalPath = req.files?.avatar[0]?.path;

    const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    if (!avatarLocalPath) {
        throw new apiError(400, "Avatar file is required");
    }

    // upload them to cloudinary

    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if (!avatar) {
        throw new apiError(400, "Avatar file upload failed");
    }

    const user = await User.create(
        {
            fullName: fullName,
            avatar: avatar.url,
            coverImage: coverImage?.url || "",
            email,
            userName: userName.toLowerCase(),
            password
        }
    )

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if (!createdUser) {
        throw new apiError(500, "Something went wrong while registering the user");
    }
    return res.status(201).json(
        new apiResponse(201, createdUser, "User registered Succesfully")
    )

}
)
const loginUser = asyncHandler(async (req, res) => {
    /* 
        1. get user creditaionals from the client side
        2. validation - check if user exists
        3. check password
        4. Generate Access Token and Refresh Token
        5. send response
    */

    const { userName, email, password } = req.body;

    if (!userName || !email) {
        throw new apiError(400, "UserName or Email is required");
    }

    const existedUser = await User.findOne(
        {
            $or: [{ userName }, { email }]
        }
    )

    if (!existedUser) {
        throw new apiError(404, "User does not exist !!, Please register first");
    }

    // check password is correct?

    const flag = await existedUser.isPasswordCorrect(password);

    if (!flag) {
        throw new apiError(401, "Enter correct password");
    }

    // generate access and refresh tokens
    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(existedUser._id);
    // const accessToken = existedUser.generateAccessToken();
    // const refreshToken = existedUser.generateRefreshToken();

    const loggedInUser = await User.findById(existedUser._id).select(
        "-password, -refreshToken"
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res.status(200).cookie("accessToken", accessToken, options).cookie("refreshToken", refreshToken, options).json(
        new apiResponse(
            200,
            {
                user: loggedInUser,
                accessToken,
                refreshToken
            }
            , "User Logged in successfully"
        )
    );


})
const logoutUser = asyncHandler(async (req, res) => {
    const user = await User.findByIdAndUpdate(req?.user._id,
        {
            $unset: {
                refreshToken: 1,

            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res.status(200).clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new apiResponse(200, {}, "User Logged out successfully")
        )
})
const changeCurrentUserPassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req?.user._id);

    if (!currentPassword || !newPassword) {
        throw new apiError(400, "Enter all field");
    }

    // verify password 

    const flag = await user.isPasswordCorrect(currentPassword);

    if (!flag) {
        throw new apiError(400, "Enter correct password");
    }

    user.password = newPassword;

    await user.save({ validateBeforeSave: false });
    return res.status(200).json(new apiResponse(200, "Password changes successfully"));

})

const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200)
        .json(new apiResponse(200, "User fetched successfully"))
})

const updateAccountDetails = asyncHandler(async (req, res) => {
    const { updatedUserFullName, updatedEmail } = req.body;

    if (!updatedUserFullName || !updatedEmail) {
        throw new apiError(400, "All field are required");
    }

    const user = await User.findByIdAndUpdate(req?.user?._id,
        {
            $set: {
                fullName: updatedUserFullName, email: updatedEmail
            }
        }
        , { new: true }).select("-password");

    return res.status(200).json(
        new apiResponse(200, "Details Updated successfully")
    )
})

const updateAvatar = asyncHandler(async (req, res) => {

    const avatarLocalPath = req.file?.path;

    if (!avatarLocalPath) {
        throw new apiError(400, "Avatar file is required");
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath);

    if (!avatar.url) {
        throw new apiError(400, "Avatar file upload failed");
    }

    const user = await User.findByIdAndUpdate(req?.user?._id, {
        $set: {
            avatar: avatar.url
        },

    });
    return res.status(200)
        .json(
            new apiResponse(200, "Avatar updated successfully")
        )
})

const updateCoverImage = asyncHandler(async (req, res) => {
    const coverImageLocalPath = req.file?.path;

    if (!coverImageLocalPath) {
        throw new apiError(400, "Please provide cover image");
    }

    const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if (!coverImage.url) {
        throw new apiError(400, "No cover Image found");
    }

    const user = await User.findByIdAndUpdate(req.user._id, {
        $set: {
            coverImage: coverImage.url,
        }
    }).select("-password");

    return res.status(200).json(
        200, "Cover Image updated Successfully"
    )

})

const getChannelDetails = asyncHandler(async (req, res) => {
    const { username } = req.params;

    if (!username?.trim()) {
        throw new apiError(400, "username is missing")
    }

    const channel = await User.aggregate([
        {
            $match: {
                userName: username?.toLowerCase()
            }
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "channel",
                as: "subscribers"
            }
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "subscriber",
                as: "subscribedTo"
            }
        },
        {
            $addFields: {
                subscriberCount: {
                    $size: "$subscribers",
                },
                subscribedCount: {
                    $size: "$subscribedTo"
                },
                isSubscribedTo: {
                    $cond: {
                        if: { $in: [req?.user._id, "$subscribers.subscriber"] },
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: {
                fullName: 1,
                userName: 1,
                subscriberCount: 1,
                subscribedCount: 1,
                isSubscribedTo: 1,
                avatar: 1,
                coverImage: 1,
                email: 1,
                createdAt: 1
            }
        }
    ])

    if (!channel?.length) {
        throw new apiError(404, "Channel does not exist")
    }
    return res.status(200).json(
        new apiResponse(200, channel[0], "User channel fetched succesfully")
    )
})

const getWatchHistory = asyncHandler(async (req, res) => {
    const user = User.aggregate([
        {
            $match: new mongoose.Types.ObjectId(req?.user._id)
        },
        {
            $lookup: {
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline: [
                                {
                                    $project: {
                                        fullName: 1,
                                        userName: 1,
                                        avatar: 1
                                    }
                                }
                            ]
                        },
                        $addFields: {
                            owner: {
                                $first: "$owner"
                            }
                        }
                    }
                ],

            }

        }
    ])

    return res.status(200).json(
        200, user[0].watchHistory, "Watch History fetched Successfully"
    )
})

export {
    registerUser, loginUser, logoutUser, changeCurrentUserPassword,
    getCurrentUser, updateAccountDetails, updateAvatar, updateCoverImage, getChannelDetails, getWatchHistory
};