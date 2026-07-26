import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import {
  generateQuizHandler,
  listQuizzesHandler,
} from "./quiz.controller";

const router = Router();

router.use(authenticate);

router.post("/generate", generateQuizHandler);
router.get("/", listQuizzesHandler);

export default router;
