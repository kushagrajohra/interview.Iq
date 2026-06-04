import isAuth from "../middleware/isAuth.js";
import {Router} from "express"
import {getCurrentUser} from "../controllers/user.controller.js";

const userRouter = Router();
userRouter.route("/current-user").get(isAuth , getCurrentUser);
export default userRouter