const router = require("express").Router();
const { auth } = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/auth");
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};
router.post("/auth/register", wrap(controller.register));
router.post("/auth/login", wrap(controller.login));
router.get("/auth/me", auth, wrap(controller.me));
module.exports = router;
