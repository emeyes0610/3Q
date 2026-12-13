var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

// 指定した回答を削除する
router.post("/", async function (req, res, next) {

  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const id = Number(req.body.id);

    const answer = await prisma.$transaction(async (tx) => {

      // 自分の回答か確認
      const target = await tx.answer.findFirst({
        where: {
          id: id,
          userId: req.session.user.id,
        },
      });

      if (!target) {
        return null;
      }

      // ベストアンサーの場合は未解決に戻す
      await tx.question.updateMany({
        where: {
          bestAnswerId: id,
        },
        data: {
          bestAnswerId: null,
          resolved: false,
        },
      });

      // 回答を削除
      return await tx.answer.delete({
        where: {
          id: id,
          userId: req.session.user.id,
        },
      });

    });

    if (!answer) {
      return res.status(403).send(`
        <script>
          alert("削除する権限がありません");
          history.back();
        </script>
      `);
    }

    const params = new URLSearchParams(req.body.returnParams || "");
    params.set("id", question.id);

    res.redirect("/detail?" + params.toString());

  } catch (error) {
    console.error(error);
    res.status(500).send("Error deleting answer");
  }
});

module.exports = router;