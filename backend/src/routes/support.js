const router = require("express").Router();
const { auth } = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/support");
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};
router.post("/support", auth, wrap(controller.create));
router.get("/support/mine", auth, wrap(controller.mine));
module.exports = router;
