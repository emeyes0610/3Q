var express = require('express');
var router = express.Router();
var bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');

// 新規登録画面を表示
router.get('/', function(req, res) {
  res.render('register', { error: '' });
});

// ユーザー情報を登録
router.post('/', async function(req, res, next) {
  try {
    const { studentId, name, password } = req.body;

    // 未入力の確認
    if (
        typeof studentId !== "string" ||
        typeof name !== "string" ||
        typeof password !== "string" ||
        !studentId.trim() ||
        !name.trim() ||
        !password.trim()
        ) {
        return res.render("register", {
            error: "すべての項目を入力してください"
        });
        }

    // パスワードの長さを確認
    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      return res.render('register', {
        error: 'パスワードは8文字以上にしてください'
      });
    }

    // 学籍番号の重複確認
    const existingUser = await prisma.user.findUnique({
      where: { studentId: studentId }
    });

    if (existingUser) {
      return res.render('register', {
        error: 'この学籍番号はすでに登録されています'
      });
    }

    // パスワードをハッシュ化
    const hashedPassword = await bcrypt.hash(password, 12);

    // DBにユーザー情報を保存
    await prisma.user.create({
      data: {
        studentId: studentId,
        name: name,
        password: hashedPassword
      }
    });

    res.redirect('/login');

  } catch (err) {
    if (err.code === 'P2002') {
      return res.render('register', {
        error: 'この学籍番号はすでに登録されています'
      });
    }
    next(err);
  }
});

module.exports = router;