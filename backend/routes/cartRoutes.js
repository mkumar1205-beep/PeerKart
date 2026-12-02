const express = require("express");

const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cartController");

const protect = require("../middleware/authMiddleware");
const requireVerifiedUser = require("../middleware/verifiedMiddleware");

const router = express.Router();

router.get("/", protect, getCart);

router.post("/", protect, requireVerifiedUser, addToCart);

router.put("/item/:productId", protect, updateCartItem);

router.delete("/item/:productId", protect, removeFromCart);

router.delete("/clear", protect, clearCart);

module.exports = router;
