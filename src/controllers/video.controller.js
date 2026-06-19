import mongoose, { Aggregate, isValidObjectId } from "mongoose"
import { Video } from "../models/video.model.js"
import { User } from "../models/user.model.js"
import { apiError } from "../utils/apiError.js"
import { apiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 10,
        query,
        sortBy = "createdAt",
        sortType = "desc",
        userId
    } = req.query;
    const matchStage = {};
    if (query) {
        matchStage.title = {
            $regex: query, // like search
            $options: "i" // case - insensitive
        };
    }
    if (userId) {
        matchStage.owner = new mongoose.Types.ObjectId(userId);
    }
    const aggregate = Video.aggregate([
        {
            $match: matchStage
        },
        {
            $sort: {
                [sortBy]: sortType === "asc" ? 1 : -1
            }
        }
    ]);
    const videos = await Video.aggregatePaginate(
        aggregate,
        {
            page: parseInt(page),
            limit: parseInt(limit)
        }
    );
    return res.status(200).json(
        new apiResponse(
            200,
            videos,
            "Videos fetched successfully"
        )
    );
});

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body
    // TODO: get video, upload to cloudinary, create video
    if (!title) {
        throw new apiError(400, "Title is missing !!");
    }
    if (!description) {
        throw new apiError(400, "Description is missing !!");
    }

    const videoLocalPath = req.files?.video?.[0]?.path;
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

    if (!videoLocalPath) {
        throw new apiError(400, "Video file is required");
    }

    if (!thumbnailLocalPath) {
        throw new apiError(400, "Thumbnail file is required");
    }

    const uploadedVideo = await uploadOnCloudinary(videoLocalPath);
    const uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath);

    const video = Video.create({
        description: description,
        title: title,
        videoFile: uploadedVideo.url,
        thumbnail: uploadedThumbnail.url,
        duration: uploadedVideo.duration,
        owner: req.user._id,
    })

    if (!video) throw new apiError(500, "Something went wrong in the video file creation");

    return res.status(201).json(
        new apiResponse(201, video, "Video uploaded Succesfully")
    )
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if (!videoId) {
        throw new apiError(400, "No Video found")
    }

    const video = await Video.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(videoId)
            }
        },
        {
            $lookup: {
                from: "comments",
                localField: "_id",
                foreignField: "video",
                as: "Comments"
            }
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "video",
                as: "Likes"
            }
        },
        {
            $addFields: {
                likesCount: {
                    $size: "$Likes"
                },
                commentsCount: {
                    $size: "$Comments"
                }
            }
        },
        {
            $project: {
                title: 1,
                description: 1,
                videoFile: 1,
                likesCount: 1,
                commentsCount: 1,
                Comments: 1,
                createdAt: 1,
            }
        }
    ])

    if (!video?.length) {
        throw new apiError(404, "resources not found")
    }
    return res.status(200).json(
        200, video[0], "Video fetched successfully!"
    )
})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: update video details like title, description, thumbnail
    const { newTitle, newDescription } = req.body;
    const thumbnailLocalPath = req.file.path;

    if (!newTitle && !newDescription && !thumbnailLocalPath) throw apiError(400, "Please enter the changes");

    const video = await Video.findById(videoId);

    if (newTitle) video.title = newTitle;
    if (newDescription) video.description = newDescription;

    if (!thumbnailLocalPath) {
        const uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath);
        if (!uploadedThumbnail) throw new apiError(500, "Error in uploading the video");
        video.thumbnail = uploadedThumbnail.url;
    }

    await video.save({ validateBeforeSave: false });
    return res.status(200).json(
        200, video, "video updated Successfully"
    )
})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const video = await Video.findById(videoId);
    if (!video) {
        throw new apiError(404, "Video not found");
    }
    await Video.findByIdAndDelete(videoId);
    return res.status(200).json(
        new apiResponse(
            200,
            {},
            "Video deleted successfully"
        )
    );
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const video = await Video.findById(videoId);
    if (!video) {
        throw new apiError(404, "Video not found");
    }
    video.isPublished = !video.isPublished;
    await video.save({ validateBeforeSave: false });
    return res.status(200).json(
        new apiResponse(
            200,
            video,
            "Publish status updated successfully"
        )
    );
})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}