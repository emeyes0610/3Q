// routes/index.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

/* GET home page. */
router.get("/", async function (req, res, next) {

  // 追加：ログインしていなければ新規登録画面へ
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const question = await prisma.question.findMany({
      orderBy: {
        id: "desc",
      },
    });

    // 未読通知の件数を取得
    const unreadCount = await prisma.notification.count({
      where: {
        userId: req.session.user.id,
        isRead: false,
      },
    });

    res.render("index", {
      question: question,
      user: req.session.user,
      unreadCount: unreadCount,
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching question");
  }
});

router.post("/", async function (req, res, next) {

  // ログインしていなければログイン画面へ
  if (!req.session.user) {
    return res.redirect("/login");
  }

  // 必須項目の確認
  if (!req.body.title?.trim() ||
      !req.body.text?.trim() ||
      !req.body.category) {
    return res.status(400).send("必須項目をすべて入力してください");
  }

  try {
    await prisma.question.create({
      data: {
        title: String(req.body.title),
        name: req.session.user.name,
        text: String(req.body.text),
        category: req.body.category,
        userId: req.session.user.id
      }
    });

    res.redirect("/");

  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating question");
  }
});

module.exports = router;