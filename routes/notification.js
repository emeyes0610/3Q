var express = require("express");
var router = express.Router();
const prisma = require("../lib/prisma");

// 通知一覧を表示
router.get("/", async function (req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const notifications = await prisma.notification.findMany({
      where: {
        userId: req.session.user.id,
      },
      include: {
        answer: {
          include: {
            question: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.render("notification", {
      notifications: notifications,
      user: req.session.user,
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("通知の取得に失敗しました");
  }
});

// 既読・未読を切り替える
router.post("/", async function (req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const id = Number(req.body.id);

    const notification = await prisma.notification.findFirst({
      where: {
        id: id,
        userId: req.session.user.id,
      },
    });

    if (!notification) {
      return res.status(404).send("通知が見つかりません");
    }

    await prisma.notification.update({
      where: {
        id: id,
        userId: req.session.user.id,
      },
      data: {
        isRead: !notification.isRead,
      },
    });

    res.redirect("/notification");

  } catch (error) {
    console.error(error);
    res.status(500).send("通知の更新に失敗しました");
  }
});

module.exports = router;