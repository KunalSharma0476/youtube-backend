import mongoose, { model, Schema } from "mongoose";

const likeSchema = new Schema({
    video : {
        type : Schema.Types.ObjectId,
        ref : "Video"
    },
    comment : {
        type : Schema.Types.ObjectId,
        ref : "Comment",
    }
})

export const Like = model("Like", likeSchema);