var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

// 回答画面を表示する
router.get("/", async function (req, res, next) {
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

    res.render("answer", { question: question });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching question");
  }
});


// 回答を登録する
router.post("/", async function (req, res, next) {
  try {
    if (
        !req.body.text?.trim() ||
        !req.body.name?.trim()
    ) {
        return res.status(400).send(`
            <script>
            alert("必須項目をすべて入力してください");
            history.back();
            </script>
        `);
    }
    const id = Number(req.body.id);

    const answer = await prisma.answer.create({
      data: {
        text: req.body.text,
        name: req.body.name,
        questionId: id,
      },
    });

    res.redirect("/detail?id=" + id);

  }
  
  catch (error) {
    console.error(error);
    res.status(500).send("Error creating answer");
  }
});

module.exports = router;