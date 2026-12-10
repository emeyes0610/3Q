// route/delete.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

//　フォーム提出後の処理
router.post("/", async function (req, res, next) {
  try {
    const id = req.body.id;
    await prisma.question.delete({
      where: { id: Number(id) },
    });
    res.render("delete");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error deleting question");
  }
});

module.exports = router;

