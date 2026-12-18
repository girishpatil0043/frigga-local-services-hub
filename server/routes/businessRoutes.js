const express = require("express");
const controller = require("../controllers/businessController");

const router = express.Router();

router.get("/", controller.listBusinesses);
router.get("/:id", controller.getBusiness);
router.post("/", controller.createBusiness);
router.put("/:id", controller.updateBusiness);
router.delete("/:id", controller.deleteBusiness);

module.exports = router;
