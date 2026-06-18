import { Router } from "express";
import { registerUser, loginUser, logoutUser, changeCurrentUserPassword,
    getCurrentUser, updateAccountDetails, updateAvatar, updateCoverImage, 
    getWatchHistory, getChannelDetails} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register").post(
    upload.fields([
        {
            name : 'avatar',
            maxCount : 1
        }, 
        {
            name : 'coverImage',
            maxCount : 1
        }
        ]),
    registerUser
);


router.route("/login").post(
    upload.none(),
    loginUser
)
// secured routes


router.route("/logout").post(
    verifyJWT,
    logoutUser
)

router.route("/change-password").post(
    upload.none(),
    verifyJWT,
    changeCurrentUserPassword
)

router.route("/current-user").get(
    verifyJWT,
    getCurrentUser
)

router.route("/update-account-details").patch(
    upload.none(),
    verifyJWT,
    updateAccountDetails
)

router.route("/update-avatar").patch(
    verifyJWT,
    upload.single("avatar"),
    updateAvatar
)

router.route("/update-cover-image").patch(
    verifyJWT,
    upload.single("coverImage"),
    updateCoverImage
)

router.route("/c/:username").get(
    verifyJWT,
    getChannelDetails,
)
router.route("/get-history").get(
    verifyJWT,
    getWatchHistory
)
export default router;