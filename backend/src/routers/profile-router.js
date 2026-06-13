import { Router } from "express";
import {
    queryUser,
    createUser,
    uploadProfileImg,
    saveImgToDB,
    getProfileImage,
    checkProfile,
    getUserProfile
} from "../controllers/profile-controller.js";
const profileRouter = Router();

profileRouter.get("/get-user/:id", queryUser);
profileRouter.post("/create-user", createUser)
profileRouter.post("/upload-avatar", uploadProfileImg);
profileRouter.post("/save-avatar", saveImgToDB);
profileRouter.get("/get-avatar/:userId", getProfileImage);
profileRouter.post("/is-verified/", checkProfile);
profileRouter.get("/profile/:userMail", getUserProfile);
export default profileRouter