import { Router } from "express";
import { analyzeWebsite, getReports, getReportById, deleteReport } from "../controllers/reportController";

const router = Router();

router.post("/analyze", analyzeWebsite);
router.get("/reports", getReports);
router.get("/reports/:id", getReportById);
router.delete("/reports/:id", deleteReport);

export default router;
