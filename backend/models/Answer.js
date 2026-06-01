const db = require('../config/database');

class Answer {
  // 开始回答问卷
  static async startSurvey(userId, surveyId) {
    const [result] = await db.execute(
      'INSERT INTO user_survey_responses (user_id, survey_id, status) VALUES (?, ?, "in_progress") ON DUPLICATE KEY UPDATE started_at = CURRENT_TIMESTAMP',
      [userId, surveyId]
    );
    return result;
  }

  // 提交答案
  static async submitAnswer(answerData) {
    const { user_id, survey_id, question_id, option_id, text_answer, is_multiple_choice } = answerData;
    
    // 如果不是多选题，删除该用户对该问题的之前答案
    if (!is_multiple_choice) {
      await db.execute(
        'DELETE FROM answers WHERE user_id = ? AND survey_id = ? AND question_id = ?',
        [user_id, survey_id, question_id]
      );
    }
    
    // 插入新答案
    const [result] = await db.execute(
      'INSERT INTO answers (user_id, survey_id, question_id, option_id, text_answer) VALUES (?, ?, ?, ?, ?)',
      [user_id, survey_id, question_id, option_id || null, text_answer || null]
    );
    
    return result;
  }

  // 完成问卷
  static async completeSurvey(userId, surveyId) {
    const [result] = await db.execute(
      'UPDATE user_survey_responses SET status = "completed", completed_at = CURRENT_TIMESTAMP WHERE user_id = ? AND survey_id = ?',
      [userId, surveyId]
    );
    return result;
  }

  // 获取用户的问卷回答
  static async getUserSurveyAnswers(userId, surveyId) {
    const [rows] = await db.execute(`
      SELECT a.*, q.question_text, q.question_type, o.option_text, o.id as option_id
      FROM answers a
      JOIN questions q ON a.question_id = q.id
      LEFT JOIN options o ON a.option_id = o.id
      WHERE a.user_id = ? AND a.survey_id = ?
      ORDER BY q.order_index, o.order_index
    `, [userId, surveyId]);
    
    // 处理多选题：将同一问题的多个选项合并
    const processedAnswers = {};
    
    rows.forEach(row => {
      const questionId = row.question_id;
      
      if (!processedAnswers[questionId]) {
        processedAnswers[questionId] = {
          question_id: row.question_id,
          question_text: row.question_text,
          question_type: row.question_type,
          answered_at: row.answered_at,
          text_answer: row.text_answer,
          option_text: row.option_text,
          selected_options: []
        };
      }
      
      // 如果是选择题且有选项，添加到selected_options数组
      if (row.question_type !== 'text' && row.option_id && row.option_text) {
        processedAnswers[questionId].selected_options.push({
          id: row.option_id,
          option_text: row.option_text
        });
      }
    });
    
    return Object.values(processedAnswers);
  }

  // 获取用户已完成的问卷
  static async getUserCompletedSurveys(userId) {
    const [rows] = await db.execute(`
      SELECT 
        s.id as survey_id,
        s.title,
        s.description,
        s.created_at as survey_created_at,
        usr.completed_at
      FROM user_survey_responses usr
      JOIN surveys s ON usr.survey_id = s.id
      WHERE usr.user_id = ? AND usr.status = 'completed'
      ORDER BY usr.completed_at DESC
    `, [userId]);
    return rows;
  }

  // 检查用户是否已完成问卷
  static async hasUserCompletedSurvey(userId, surveyId) {
    const [rows] = await db.execute(
      'SELECT id FROM user_survey_responses WHERE user_id = ? AND survey_id = ? AND status = "completed"',
      [userId, surveyId]
    );
    return rows.length > 0;
  }

  // 获取问卷的所有回答
  static async getSurveyResponses(surveyId) {
    const [rows] = await db.execute(`
      SELECT 
        usr.id as response_id,
        usr.completed_at,
        u.username,
        u.email,
        a.question_id,
        q.question_text,
        q.question_type,
        a.option_id,
        o.option_text,
        a.text_answer
      FROM user_survey_responses usr
      JOIN users u ON usr.user_id = u.id
      JOIN answers a ON usr.user_id = a.user_id AND usr.survey_id = a.survey_id
      JOIN questions q ON a.question_id = q.id
      LEFT JOIN options o ON a.option_id = o.id
      WHERE usr.survey_id = ? AND usr.status = 'completed'
      ORDER BY usr.completed_at DESC, q.order_index, o.order_index
    `, [surveyId]);
    return rows;
  }

  // 清空用户对特定问题的所有答案
  static async clearQuestionAnswers(userId, surveyId, questionId) {
    await db.execute(
      'DELETE FROM answers WHERE user_id = ? AND survey_id = ? AND question_id = ?',
      [userId, surveyId, questionId]
    );
  }
}

module.exports = Answer; 