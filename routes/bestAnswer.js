var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

router.post("/", async function (req, res, next) {

  // ログイン確認
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const questionId = Number(req.body.questionId);
    const answerId = Number(req.body.answerId);

    // 質問を取得
    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    // 質問者本人か確認
    if (question.userId !== req.session.user.id) {
      return res.status(403).send(`
        <script>
          alert("ベストアンサーを選ぶ権限がありません");
          history.back();
        </script>
      `);
    }

    // この質問に属する回答か確認
    const answer = await prisma.answer.findFirst({
      where: {
        id: answerId,
        questionId: questionId,
      },
    });

    if (!answer) {
      return res.status(404).send("回答が見つかりません");
    }

    // すでに選択済みか確認
    const isSelected = question.bestAnswerId === answerId;

    // ベストアンサーと解決状態を更新
    await prisma.question.update({
      where: {
        id: questionId,
        userId: req.session.user.id,
      },
      data: {
        bestAnswerId: isSelected ? null : answerId,
        resolved: !isSelected,
      },
    });

    const params = new URLSearchParams(req.body.returnParams || "");
params.set("id", question.id);

res.redirect("/detail?" + params.toString());

  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating best answer");
  }
});

module.exports = router;