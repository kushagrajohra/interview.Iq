import { Router } from 'express';
import { googleAuth , logout , } from '../controllers/auth.controller.js';
import {getCurrentUser} from "../controllers/user.controller.js";
import isAuth from "../middleware/isAuth.js";

const router= Router();
router.route("/google").post(googleAuth);
router.get("/logout" , logout)
//router.route("/currentuser").get(isAuth , getCurrentuser);

export default router;