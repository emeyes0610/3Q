var express = require("express");
var router = express.Router();
var bcrypt = require("bcryptjs");

const prisma = require("../lib/prisma");

// ログイン画面を表示
router.get("/", function (req, res) {
  res.render("login", { error: "" });
});

// ログイン処理
router.post("/", async function (req, res, next) {
  try {
    const { studentId, password } = req.body;

    if (typeof studentId !== "string" ||
        typeof password !== "string" ||
        !studentId || !password ||
        Buffer.byteLength(password, "utf8") > 72) {
      return res.render("login", {
        error: "学籍番号とパスワードを確認してください"
      });
    }

    // 学籍番号からユーザーを検索
    const user = await prisma.user.findUnique({
      where: {
        studentId: studentId
      }
    });

    // パスワードが正しいか確認
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.render("login", {
        error: "学籍番号またはパスワードが間違っています"
      });
    }

    // Sessionを新しく作る
    req.session.regenerate(function (err) {
      if (err) return next(err);

      // Sessionにユーザー情報を保存
      req.session.user = {
        id: user.id,
        studentId: user.studentId,
        name: user.name
      };

      req.session.save(function (err) {
        if (err) return next(err);

        // トップページに移動
        res.redirect("/");
      });
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;