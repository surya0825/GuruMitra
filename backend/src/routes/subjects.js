const router = require("express").Router();
const { auth } = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/subjects");
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};
router.get("/subjects", wrap(controller.all));
module.exports = router;
