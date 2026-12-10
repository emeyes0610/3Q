// route/index.js
var express = require("express");
var router = express.Router();

const prisma = require("../lib/prisma");

/* GET home page. */
router.get("/", async function (req, res, next) {
  try {
    const question = await prisma.question.findMany({
      orderBy: {
          id: "desc",
      },
    });
    res.render("index", { question: question });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching question");
  }
});

router.post("/", async function (req, res, next) {
  if (
      !req.body.title?.trim() ||
      !req.body.text?.trim() ||
      !req.body.name?.trim() ||
      !req.body.category
    ){
      return res.status(400).send(`
        <script>
          alert("必須項目をすべて入力してください");
          history.back();
        </script>
      `);
    }
  try {
    await prisma.question.create({
      data: {
        title: String(req.body.title),
        name: String(req.body.name),
        text: String(req.body.text),
        category: req.body.category,
      },
    });
    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating question");
  }
});

module.exports = router;