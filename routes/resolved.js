var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

router.post("/", async function (req, res, next) {

  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const id = Number(req.body.id);

    const question = await prisma.question.findUnique({
      where: { id: id },
    });

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    // 質問者本人か確認
    if (question.userId !== req.session.user.id) {
      return res.status(403).send(`
        <script>
          alert("解決状態を変更する権限がありません");
          history.back();
        </script>
      `);
    }

    // 解決状態を変更してDBに保存
    await prisma.question.update({
      where: {
        id: id,
        userId: req.session.user.id,
      },
      data: {
        resolved: !question.resolved,
        bestAnswerId: question.resolved ? null : question.bestAnswerId,
      },
    });

    const params = new URLSearchParams(req.body.returnParams || "");
    params.set("id", question.id);

    res.redirect("/detail?" + params.toString());

  } catch (error) {
    console.error(error);
    res.status(500).send("解決状態の変更に失敗しました");
  }
});

module.exports = router;