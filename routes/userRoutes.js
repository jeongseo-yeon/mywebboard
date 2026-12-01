const express = require('express');
const router = express.Router();
const dbConn = require('../db/dbConnect');

router.post('/register', async (req, res) => {
  const { userid, passwd, name, email } = req.body;

  if (!userid || !passwd || !name || !email) {
    return res.status(400).send('필수값이 입력되지 않았습니다.');
  }

  // 사용자 존재 여부 조회
  try {
    const selectSql = 'SELECT * FROM user WHERE userid = ?';
    const [rows] = await dbConn.query(selectSql, [userid]);

    if (rows.length > 0) {
      console.error('중복 아이디:', userid);
      return res.render('register_res', {
        error: true,
        msg: '이미 사용중인 아이디 입니다.',
      });
    }
  } catch (error) {
    console.error('select 쿼리 실행 오류 발생:', error);
    return res.status(500).send('쿼리 실행 오류');
  }

  // 사용자 추가 (실제 테이블 컬럼명에 맞게 조정하세요)
  try {
    const insertSql =
      'INSERT INTO user (userid, passwd, name, email, created_at) VALUES (?, ?, ?, ?, NOW())';
    const [result] = await dbConn.query(insertSql, [userid, passwd, name, email]);

    console.log('사용자 등록 성공:', result);
    return res.render('register_res', {
      error: false,
      name: name,
    });
  } catch (err) {
    console.error('쿼리 실행 오류:', err);
    return res.status(500).send('쿼리 실행 오류');
  }
});

router
  .route('/login')
  .get((req, res) => {
    res.render('login');
  })
  .post(async (req, res) => {
    // post data 가져오기
    const { userid, passwd } = req.body;
    if (!userid || !passwd) {
      return res.status(400).send('필수값이 입력되지 않았습니다.');
    }

    // mysql 연결 불러오기
    const dbConn = require('../db/dbConnect');

    // 사용자 존재 여부 조회
    try {
      const sql = 'SELECT * FROM user WHERE userid = ? AND passwd = PASSWORD(?)';
      const [rows] = await dbConn.query(sql, [userid, passwd]);

      if (rows.length === 0) {
        return res.render('login_res', {
          error: true,
          msg: '아이디 또는 비밀번호가 일치하지 않습니다.',
        });
      }

      const name = rows[0].name;
      return res.render('login_res', { error: false, name: name });
    } catch (err) {
      console.error('select 쿼리 실행 오류 발생 : ', err);
      return res.status(500).send('쿼리 실행 오류');
    }
  });

module.exports = router;