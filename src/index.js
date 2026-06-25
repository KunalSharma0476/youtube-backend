import dotenv from "dotenv";

dotenv.config({
    path: "./.env",
});

import { configureCloudinary } from "./utils/cloudinary.js";
import {app} from "./app.js";
import connectDB from "./db/index.js";

configureCloudinary();

connectDB()
.then(() => {
    app.listen(process.env.PORT || 8000, () => {
        console.log(`⚙️ Server is running on port ${process.env.PORT}`);
    })
})
.catch((err) => {
    console.log("MongoDB connection failed!! ", err);
});
