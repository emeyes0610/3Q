// route/search.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

router.get("/", async function (req, res, next) {
  try {
    const keyword = req.query.keyword || "";
    const category = req.query.category || "all";

    // キーワードの検索条件を作成
    const condition = {
      OR: [
        { title: { contains: keyword } },
        { text: { contains: keyword } }
      ],
    };

    // カテゴリーの検索条件を追加
    if (category !== "all") {
      condition.category = category;
    }

    // 条件に合う質問を取得
    const question = await prisma.question.findMany({
      where: condition,
      orderBy: {
        id: "desc",
      },
    });

    res.render("search", {
      question: question,
      keyword: keyword,
      category: category,
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error searching question");
  }
});

module.exports = router;