import { asyncHandler } from "../utils/asyncHandler.js"
import { apiError } from "../utils/apiError.js"
import { apiResponse } from "../utils/apiResponse.js"
import { Subscription } from "../models/subscription.model.js"

const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    const userId = req.user?._id;

    if (!channelId) {
        throw new apiError(400, "No channel exists");
    }

    if (!userId) {
        throw new apiError(401, "Unauthorized request");
    }

    const subscription = await Subscription.findOne({
        channel: channelId,
        subscriber: userId
    });

    if (subscription) {
        await Subscription.findByIdAndDelete(subscription._id);

        return res.status(200).json(
            new apiResponse(
                200,
                {},
                "Unsubscribed successfully"
            )
        );
    }

    const newSubscription = await Subscription.create({
        channel: channelId,
        subscriber: userId
    });

    return res.status(200).json(
        new apiResponse(
            200,
            newSubscription,
            "Subscribed successfully"
        )
    );
});

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    if (!channelId) {
        throw new apiError(400, "No channel exists");
    }

    const subscribers = await Subscription.find({
        channel: channelId
    }).populate("subscriber");
    return res.status(200).json(new apiResponse(200, subscribers, "All subscribers fetched successfully"));
})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    if (!userId) {
        throw new apiError(400, "No user exists");
    }

    const subscriptions = await Subscription.find({
        subscriber: userId
    }).populate("channel");
    return res.status(200).json(new apiResponse(200, subscriptions, "All subscriptions fetched successfully"));
})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}