import { Router } from "express";
import { toggleFollow, getFollowersAndFollowing } from "../controllers/following-controller.js";
const followingRouter = Router();

followingRouter.post("/follow-user/:followingId",toggleFollow);
followingRouter.get("/get-follower/:id",getFollowersAndFollowing);

export default followingRouter