// route/edit.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");
// 編集画面を表示する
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

    res.render("edit", { question: question });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching question");
  }
});

router.post("/", async function (req, res, next) {
  try {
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
    const question =  await prisma.question.update({
      where: {
          id: id,
      },
      data: {
        title: req.body.title,
        text: req.body.text,
        category: req.body.category,
      },
    });
    res.redirect("/detail?id=" + id);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating question");
  }
});

module.exports = router;