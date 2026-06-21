import mongoose from "mongoose"
import {Video} from "../models/video.model.js"
import {Subscription} from "../models/subscription.model.js"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/apiError.js"
import {ApiResponse} from "../utils/apiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getChannelStats = asyncHandler(async (req, res) => {
    const channelId = req.user?._id;

    const totalSubscribers = await Subscription.countDocuments({
        channel: channelId
    });

    const totalVideos = await Video.countDocuments({
        owner: channelId
    });

    const videos = await Video.find({
        owner: channelId
    });

    const totalViews = videos.reduce(
        (acc, video) => acc + video.views,
        0
    );

    const videoIds = videos.map(video => video._id);

    const totalLikes = await Like.countDocuments({
        video: {
            $in: videoIds
        }
    });

    const stats = {
        totalSubscribers,
        totalVideos,
        totalViews,
        totalLikes
    };

    return res.status(200).json(
        new ApiResponse(
            200,
            stats,
            "Channel stats fetched successfully"
        )
    );
});

const getChannelVideos = asyncHandler(async (req, res) => {
    const channelId = req.user?._id;

    const videos = await Video.find({
        owner: channelId
    }).sort({
        createdAt: -1
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            videos,
            "Channel videos fetched successfully"
        )
    );
});
export {
    getChannelStats, 
    getChannelVideos
    }