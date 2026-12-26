const router = require("express").Router();
const { auth } = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/admin");
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};
router.get("/admin/users", auth, allowRoles("admin"), wrap(controller.users));
router.patch(
  "/admin/users/:id/approve",
  auth,
  allowRoles("admin"),
  wrap(controller.approve),
);
router.patch(
  "/admin/users/:id/reject",
  auth,
  allowRoles("admin"),
  wrap(controller.reject),
);
router.get(
  "/admin/support",
  auth,
  allowRoles("admin"),
  wrap(controller.tickets),
);
router.patch(
  "/admin/support/:id/close",
  auth,
  allowRoles("admin"),
  wrap(controller.close),
);
module.exports = router;
