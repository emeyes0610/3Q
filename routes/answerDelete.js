var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

// 指定した回答を削除する
router.post("/", async function (req, res, next) {
  try {
    const id = Number(req.body.id);

    const answer = await prisma.answer.delete({
      where: {
        id: id,
      },
    });

    res.redirect("/detail?id=" + answer.questionId);

  } catch (error) {
    console.error(error);
    res.status(500).send("Error deleting answer");
  }
});

module.exports = router;