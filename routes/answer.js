// routes/answer.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

// 回答画面を表示する
router.get("/", async function (req, res, next) {

  // ログイン確認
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

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    // 回答画面に戻り先の情報も渡す
    res.render("answer", {
      question: question,
      user: req.session.user,
      returnParams: req.query.returnParams || "",
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching question");
  }
});

// 回答を登録する
router.post("/", async function (req, res, next) {

  // ログイン確認
  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {

    // 必須項目の確認
    if (!req.body.text?.trim()) {
      return res.status(400).send(`
        <script>
          alert("必須項目をすべて入力してください");
          history.back();
        </script>
      `);
    }

    const id = Number(req.body.id);

    // 質問の情報を取得
    const question = await prisma.question.findUnique({
      where: {
        id: id,
      },
    });

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    // 回答を投稿
    const answer = await prisma.answer.create({
      data: {
        text: req.body.text,
        name: req.session.user.name,
        questionId: id,
        userId: req.session.user.id,

        // 自分以外の質問に回答した場合、通知を作成
        ...(question.userId !== req.session.user.id
          ? {
              notifications: {
                create: {
                  userId: question.userId,
                },
              },
            }
          : {}),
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
    console.error(error);
    res.status(500).send("Error creating answer");
  }
});

module.exports = router;