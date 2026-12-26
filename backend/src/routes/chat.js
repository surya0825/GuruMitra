const router = require("express").Router();
const { auth } = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/chat");
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};
router.get(
  "/chat/:requestId",
  auth,
  allowRoles("mentor", "parent"),
  wrap(controller.history),
);
module.exports = router;
