// route/detail.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

/* GET home page. */
router.get("/", async function (req, res, next) {
  try {
    const id = Number(req.query.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).send("不正な質問IDです");
    }

    const question = await prisma.question.findUnique({
      where: {
        id: id,
      },
      include: {
        answers: true,
      },
    });
    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    res.render("detail", { question: question });

  } catch (error) {
    console.error(error);
    res.status(500).send("質問の取得に失敗しました");
  }
});

  module.exports = router;