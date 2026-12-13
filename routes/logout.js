var express = require("express");
var router = express.Router();

router.post("/", function (req, res, next) {
  req.session.destroy(function (err) {
    if (err) {
      return next(err);
    }

    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
});

module.exports = router;