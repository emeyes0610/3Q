// routes/edit.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

// 編集画面を表示する
router.get("/", async function (req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const id = Number(req.query.id);

    const question = await prisma.question.findUnique({
      where: {
        id: id,
      },
    });

    // 質問が存在するか確認
    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    // 編集権限の確認
    if (question.userId !== req.session.user.id) {
      return res.status(403).send(`
        <script>
          alert("この質問を編集する権限がありません");
          history.back();
        </script>
      `);
    }

    // 編集画面に戻り先の情報も渡す
    res.render("edit", {
      question: question,
      returnParams: req.query.returnParams || "",
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching question");
  }
});

// 編集内容を保存する
router.post("/", async function (req, res, next) {

  // ログイン確認
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {

    // 必須項目の確認
    if (
      !req.body.title?.trim() ||
      !req.body.text?.trim() ||
      !req.body.category
    ) {
      return res.status(400).send(`
        <script>
          alert("必須項目をすべて入力してください");
          history.back();
        </script>
      `);
    }

    const id = Number(req.body.id);

    // 質問を更新する
    const question = await prisma.question.update({
      where: {
        id: id,
        userId: req.session.user.id,
      },
      data: {
        title: req.body.title,
        text: req.body.text,
        category: req.body.category,
      },
    });

    // 戻り先の情報を維持する
    const params = new URLSearchParams(
      req.body.returnParams || ""
    );

    params.set("id", id);

    // 質問詳細画面に戻る
    res.redirect("/detail?" + params.toString());

  } catch (error) {

    // 編集権限がない場合
    if (error.code === "P2025") {
      return res.status(403).send(`
        <script>
          alert("この質問を編集する権限がありません");
          history.back();
        </script>
      `);
    }

    console.error(error);
    res.status(500).send("Error updating question");
  }
});

module.exports = router;