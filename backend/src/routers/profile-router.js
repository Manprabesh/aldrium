import { Router } from "express";
import { embedVector,queryVector,createUser } from "../controllers/profile-controller.js";
const profileRouter = Router();
profileRouter.post("/create-vector",embedVector)
profileRouter.get("/get-vector",queryVector)
profileRouter.post("/create-user",createUser)
export default profileRouter