// routes/delete.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

// 質問を削除する
router.post("/", async function (req, res, next) {

  // ログイン確認
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const id = req.body.id;

    // 自分の質問だけ削除する
    await prisma.question.delete({
      where: {
        id: Number(id),
        userId: req.session.user.id,
      },
    });

    res.render("delete");

  } catch (error) {

    // 削除権限がない、または質問が存在しない場合
    if (error.code === "P2025") {
      return res.status(403).send(`
        <script>
          alert("削除する権限がありません");
          history.back();
        </script>
      `);
    }

    console.error(error);
    res.status(500).send("Error deleting question");
  }
});

module.exports = router;