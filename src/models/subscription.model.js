import mongoose, { model } from "mongoose";
import { Schema } from "mongoose";

const subscriptionSchema = Schema(
    {
        channel : {
            type : Schema.Types.ObjectId,
            ref : "User"
        }, 
        subscriber : {
            type : Schema.Types.ObjectId,
            ref : "User"
        }
    }, {timestamps : true}
)

export const Subscription = model("Subscription", subscriptionSchema);