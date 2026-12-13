// route/detail.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

/* GET home page. */
router.get("/", async function (req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }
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
        answers: {
          orderBy: {
            id: "asc",
          },
          include: {
            likes: true,
          },
        },
      },
    });
    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }
    // ベストアンサーを一番上に表示する
    question.answers.sort((a, b) => {
      if (a.id === question.bestAnswerId) return -1;
      if (b.id === question.bestAnswerId) return 1;
      return a.id - b.id;
    });
    // 戻り先の初期設定
    let backUrl = "/";
    let backLabel = "質問一覧に戻る";

    // 通知一覧から来た場合
    if (req.query.from === "notification") {
      backUrl = "/notification";
      backLabel = "通知一覧に戻る";
    }

    // 検索結果から来た場合
    if (req.query.from === "search") {
      const params = new URLSearchParams({
        keyword: req.query.keyword || "",
        category: req.query.category || "all",
        status: req.query.status || "all",
        sort: req.query.sort || "new",
      });

      backUrl = "/search?" + params.toString();
      backLabel = "検索結果に戻る";
    }

    // 戻り先の情報を保存する
    const returnParams = new URLSearchParams();

    for (const key of ["from", "keyword", "category", "status", "sort"]) {
      if (typeof req.query[key] === "string") {
        returnParams.set(key, req.query[key]);
      }
    }

    res.render("detail", {
      question: question,
      user: req.session.user,
      backUrl: backUrl,
      backLabel: backLabel,
      returnParams: returnParams.toString(),
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("質問の取得に失敗しました");
  }
});

  module.exports = router;