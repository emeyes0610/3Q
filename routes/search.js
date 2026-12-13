var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

router.get("/", async function (req, res, next) {

  if (!req.session.user) {
    return res.redirect("/login");
  }

  try {
    const keyword = req.query.keyword || "";
    const category = req.query.category || "all";
    const status = req.query.status || "all";
    const sort = req.query.sort || "new";
    
    if (
      typeof keyword !== "string" ||
      !["all", "class", "project", "other"].includes(category) ||
      !["all", "resolved", "unresolved"].includes(status) ||
      !["new", "most"].includes(sort)
    ) {
      return res.status(400).send("検索条件が正しくありません");
    }

    // キーワード検索
    const where = {
      OR: [
        { title: { contains: keyword } },
        { text: { contains: keyword } },
      ],
    };

    // カテゴリの絞り込み
    if (category !== "all") {
      where.category = category;
    }

    // 解決状態の絞り込み
    if (status === "resolved") {
      where.resolved = true;
    }

    if (status === "unresolved") {
      where.resolved = false;
    }

    // 並べ替え
    let orderBy = { id: "desc" };

    if (sort === "most") {
      orderBy = [
        { answers: { _count: "desc" } },
        { id: "desc" },
      ];
    }

    // DBから質問を取得
    const question = await prisma.question.findMany({
      where: where,
      orderBy: orderBy,
      include: {
        _count: {
          select: {
            answers: true,
          },
        },
      },
    });

    // 検索結果を表示
    res.render("search", {
      question: question,
      keyword: keyword,
      category: category,
      status: status,
      sort: sort,
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("検索処理に失敗しました");
  }
});

module.exports = router;