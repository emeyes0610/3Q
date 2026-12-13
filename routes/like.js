var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

router.post("/", async function (req, res, next) {

  // ログイン確認
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const answerId = Number(req.body.answerId);
    const userId = req.session.user.id;

    // 回答を取得
    const answer = await prisma.answer.findUnique({
      where: { id: answerId },
    });

    if (!answer) {
      return res.status(404).send("回答が見つかりません");
    }

    // すでにいいねしているか確認
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_answerId: {
          userId: userId,
          answerId: answerId,
        },
      },
    });

    if (existingLike) {

      // いいねを取り消す
      await prisma.like.deleteMany({
        where: {
          userId: userId,
          answerId: answerId,
        },
      });

    } else {

      // いいねを登録する
      await prisma.like.createMany({
        data: {
          userId: userId,
          answerId: answerId,
        },
        skipDuplicates: true,
      });

    }

    const params = new URLSearchParams(req.body.returnParams || "");
    params.set("id", answer.questionId);

    res.redirect("/detail?" + params.toString());

  } catch (error) {
    console.error(error);
    res.status(500).send("いいねの処理に失敗しました");
  }
});

module.exports = router;