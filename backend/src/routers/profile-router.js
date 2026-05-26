import { Router } from "express";
import { embedVector,queryUser,createUser, uploadProfileImg, saveImgToDB, getProfileImage } from "../controllers/profile-controller.js";
const profileRouter = Router();
profileRouter.post("/create-vector",embedVector);
profileRouter.get("/get-user",queryUser);
profileRouter.post("/create-user",createUser)
profileRouter.post("/upload-avatar",uploadProfileImg);
profileRouter.post("/save-avatar",saveImgToDB);
profileRouter.get("/get-avatar/:userId",getProfileImage);
export default profileRouter