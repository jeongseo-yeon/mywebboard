const express = require('express');
const bcrypt = require('bcrypt');
const dbConn = require('../db/dbConnect');

const router = express.Router();
const SALT_ROUNDS = 10;

// 회원가입
router
  .route('/reg')
  .get((req, res) => {
    res.render('register');
  })
  .post(async (req, res) => {
    const { userid, passwd, name, email } = req.body;

    if (!userid || !passwd || !name || !email) {
      return res.status(400).send('필수값이 입력되지 않았습니다.');
    }

    try {
      // 1. 사용자 존재 여부 조회 (바인딩 사용)
      const checkSql = 'SELECT userid FROM user WHERE userid = ?';
      const [rows] = await dbConn.query(checkSql, [userid]);

      if (rows.length > 0) {
        return res.render('register_res', {
          error: true,
          msg: '이미 사용중인 아이디 입니다.',
        });
      }

      // 2. 비밀번호 해싱 후 사용자 추가
      const hashedPassword = await bcrypt.hash(passwd, SALT_ROUNDS);
      const insertSql =
        'INSERT INTO user (userid, passwd, name, email, regdate) VALUES (?, ?, ?, ?, NOW())';
      const [results] = await dbConn.query(insertSql, [
        userid,
        hashedPassword,
        name,
        email,
      ]);

      console.log('사용자 등록 성공:', results);
      return res.render('register_res', {
        error: false,
        name,
      });
    } catch (err) {
      console.error('회원가입 처리 오류:', err);
      return res.status(500).send('서버 쿼리 실행 오류');
    }
  });

// 로그인
router
  .route('/login')
  .get((req, res) => {
    res.render('login');
  })
  .post(async (req, res) => {
    const { userid, passwd } = req.body;

    if (!userid || !passwd) {
      return res.status(400).send('필수값이 입력되지 않았습니다.');
    }

    try {
      const sql = 'SELECT userid, passwd, name FROM user WHERE userid = ?';
      const [rows] = await dbConn.query(sql, [userid]);

      if (rows.length === 0) {
        return res.render('login_res', {
          error: true,
          msg: '아이디 또는 비밀번호가 일치하지 않습니다.',
        });
      }

      const user = rows[0];
      const isMatch = await bcrypt.compare(passwd, user.passwd);

      if (!isMatch) {
        return res.render('login_res', {
          error: true,
          msg: '아이디 또는 비밀번호가 일치하지 않습니다.',
        });
      }

      // 세션에 사용자 정보 저장
      req.session.userid = user.userid;
      req.session.name = user.name;

      return res.render('login_res', {
        error: false,
        name: user.name,
      });
    } catch (err) {
      console.error('로그인 처리 오류:', err);
      return res.status(500).send('서버 쿼리 실행 오류');
    }
  });

// 내 정보 조회
router.route('/info').get((req, res) => {
  const userid = req.session?.userid;
  const name = req.session?.name;

  if (!userid || !name) {
    return res.status(401).send('로그인이 필요합니다');
  }

  return res.status(200).send(`사용자 정보 : ${userid} / ${name}`);
});

module.exports = router;