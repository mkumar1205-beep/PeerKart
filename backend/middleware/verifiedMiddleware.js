/**
 * Middleware to ensure a student account has completed proctor verification
 * before performing marketplace actions (listing, buying, renting, exchanging).
 */
const requireVerifiedUser = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Please login.",
    });
  }

  if (req.user.role === "admin") {
    return next();
  }

  if (!req.user.isVerified || req.user.proctorVerificationStatus !== "Verified") {
    return res.status(403).json({
      success: false,
      code: "ACCOUNT_ON_HOLD",
      proctorVerificationStatus: req.user.proctorVerificationStatus || "Pending",
      message:
        req.user.proctorVerificationStatus === "Rejected"
          ? "Your proctor verification was rejected. Please update your proctor email in your profile."
          : "Your account is on hold pending proctor verification. You can browse the site, but you cannot buy or list items until your proctor confirms your account.",
    });
  }

  return next();
};

module.exports = requireVerifiedUser;
