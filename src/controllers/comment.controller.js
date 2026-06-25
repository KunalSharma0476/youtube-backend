import mongoose from "mongoose"
import {comment} from "../models/comment.model.js"
import {apiError} from "../utils/apiError.js"
import {apiResponse} from "../utils/apiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getVideoComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apiError(400, "Invalid video id");
    }

    const comments = await comment.find({ video: videoId })
        .populate("owner")
        .sort({ createdAt: -1 })
        .skip((parseInt(page) - 1) * parseInt(limit))
        .limit(parseInt(limit));

    return res.status(200).json(
        new apiResponse(
            200,
            comments,
            "Comments fetched successfully"
        )
    );
});

const addComment = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new apiResponse(400, "Invalid video id");
    }

    if (!content?.trim()) {
        throw new apiResponse(400, "Comment content is required");
    }

    const comment = await comment.create({
        content,
        video: videoId,
        owner: req.user._id
    });

    return res.status(201).json(
        new apiResponse(
            201,
            comment,
            "Comment added successfully"
        )
    );
});

const updateComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(commentId)) {
        throw new apiResponse(400, "Invalid comment id");
    }
    if (!content?.trim()) {
        throw new apiResponse(400, "Comment content is required");
    }
    const comment = await comment.findByIdAndUpdate(
        commentId,
        {
            $set: {
                content
            }
        },
        {
            new: true
        }
    );
    if (!comment) {
        throw new apiResponse(404, "Comment not found");
    }
    return res.status(200).json(
        new apiResponse(
            200,
            comment,
            "Comment updated successfully"
        )
    );
});

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    if (!mongoose.isValidObjectId(commentId)) {
        throw new apiResponse(400, "Invalid comment id");
    }

    const comment = await Comment.findByIdAndDelete(commentId);

    if (!comment) {
        throw new apiResponse(404, "Comment not found");
    }

    return res.status(200).json(
        new apiResponse(
            200,
            {},
            "Comment deleted successfully"
        )
    );
});

export {
    getVideoComments, 
    addComment, 
    updateComment,
     deleteComment
}