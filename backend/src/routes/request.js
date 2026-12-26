const router = require("express").Router();
const { auth } = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/request");
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};
router.post("/requests", auth, allowRoles("parent"), wrap(controller.create));
router.get("/requests/mine", auth, allowRoles("parent"), wrap(controller.mine));
router.patch(
  "/requests/:id/accept",
  auth,
  allowRoles("mentor"),
  wrap(controller.accept),
);
router.patch(
  "/requests/:id/reject",
  auth,
  allowRoles("mentor"),
  wrap(controller.reject),
);
module.exports = router;
