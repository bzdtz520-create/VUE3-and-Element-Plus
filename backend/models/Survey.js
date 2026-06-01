const db = require('../config/database');

class Survey {
  // 创建问卷
  static async create(surveyData) {
    const { title, description, created_by } = surveyData;
    const [result] = await db.execute(
      'INSERT INTO surveys (title, description, created_by) VALUES (?, ?, ?)',
      [title, description, created_by]
    );
    return result;
  }

  // 获取所有问卷
  static async getAll() {
    const [rows] = await db.execute(`
      SELECT s.*, u.username as creator_name 
      FROM surveys s 
      LEFT JOIN users u ON s.created_by = u.id 
      ORDER BY s.created_at DESC
    `);
    return rows;
  }

  // 获取活跃问卷
  static async getActive() {
    const [rows] = await db.execute(`
      SELECT s.*, u.username as creator_name 
      FROM surveys s 
      LEFT JOIN users u ON s.created_by = u.id 
      WHERE s.status = 'active' 
      ORDER BY s.created_at DESC
    `);
    return rows;
  }

  // 通过ID获取问卷详情
  static async getById(id) {
    const [rows] = await db.execute(`
      SELECT s.*, u.username as creator_name 
      FROM surveys s 
      LEFT JOIN users u ON s.created_by = u.id 
      WHERE s.id = ?
    `, [id]);
    return rows[0];
  }

  // 获取问卷及其问题和选项
  static async getFullSurvey(id) {
    const survey = await this.getById(id);
    if (!survey) return null;

    const [questions] = await db.execute(`
      SELECT * FROM questions 
      WHERE survey_id = ? 
      ORDER BY order_index
    `, [id]);

    for (let question of questions) {
      const [options] = await db.execute(`
        SELECT * FROM options 
        WHERE question_id = ? 
        ORDER BY order_index
      `, [question.id]);
      question.options = options;
    }

    survey.questions = questions;
    return survey;
  }

  // 更新问卷状态
  static async updateStatus(id, status) {
    const [result] = await db.execute(
      'UPDATE surveys SET status = ? WHERE id = ?',
      [status, id]
    );
    return result;
  }

  // 删除问卷
  static async delete(id) {
    // 先删除相关的答案
    await db.execute('DELETE FROM answers WHERE survey_id = ?', [id]);
    
    // 删除用户问卷回答记录
    await db.execute('DELETE FROM user_survey_responses WHERE survey_id = ?', [id]);
    
    // 删除选项
    await db.execute(`
      DELETE FROM options 
      WHERE question_id IN (
        SELECT id FROM questions WHERE survey_id = ?
      )
    `, [id]);
    
    // 删除问题
    await db.execute('DELETE FROM questions WHERE survey_id = ?', [id]);
    
    // 删除问卷
    const [result] = await db.execute('DELETE FROM surveys WHERE id = ?', [id]);
    return result;
  }

  // 创建问题
  static async createQuestion(questionData) {
    const { survey_id, question_text, question_type, is_required, order_index } = questionData;
    const [result] = await db.execute(
      'INSERT INTO questions (survey_id, question_text, question_type, is_required, order_index) VALUES (?, ?, ?, ?, ?)',
      [survey_id, question_text, question_type, is_required, order_index]
    );
    return result;
  }

  // 创建选项
  static async createOption(optionData) {
    const { question_id, option_text, order_index } = optionData;
    const [result] = await db.execute(
      'INSERT INTO options (question_id, option_text, order_index) VALUES (?, ?, ?)',
      [question_id, option_text, order_index]
    );
    return result;
  }

  // 获取问卷统计信息
  static async getStatistics(id) {
    const [totalResponses] = await db.execute(
      'SELECT COUNT(*) as total FROM user_survey_responses WHERE survey_id = ? AND status = "completed"',
      [id]
    );

    const [choiceStats] = await db.execute(`
      SELECT 
        q.id as question_id,
        q.question_text,
        q.question_type,
        o.id as option_id,
        o.option_text,
        COALESCE(COUNT(a.id), 0) as count
      FROM questions q
      LEFT JOIN options o ON q.id = o.question_id
      LEFT JOIN answers a ON o.id = a.option_id AND EXISTS (
        SELECT 1 FROM user_survey_responses usr 
        WHERE usr.user_id = a.user_id 
        AND usr.survey_id = a.survey_id 
        AND usr.survey_id = ? 
        AND usr.status = 'completed'
      )
      WHERE q.survey_id = ? AND (q.question_type = 'single_choice' OR q.question_type = 'multiple_choice')
      GROUP BY q.id, o.id
      ORDER BY q.order_index, o.order_index
    `, [id, id]);

    const [textStats] = await db.execute(`
      SELECT 
        q.id as question_id,
        q.question_text,
        q.question_type,
        COUNT(a.id) as response_count
      FROM questions q
      LEFT JOIN answers a ON q.id = a.question_id AND a.text_answer IS NOT NULL AND a.text_answer <> ''
      WHERE q.survey_id = ? AND q.question_type = 'text'
      GROUP BY q.id
      ORDER BY q.order_index
    `, [id]);

    return {
      total_responses: totalResponses[0].total,
      choice_question_stats: choiceStats,
      text_question_stats: textStats
    };
  }

  // 获取问卷回答人数可视化数据
  static async getResponseChartData(limit = 10) {
    // 确保limit是数字且大于0
    const safeLimit = Math.max(1, Math.min(100, parseInt(limit) || 10));
    
    const [rows] = await db.execute(`
      SELECT 
        s.id,
        s.title,
        COUNT(usr.id) as response_count
      FROM surveys s
      LEFT JOIN user_survey_responses usr ON s.id = usr.survey_id AND usr.status = 'completed'
      GROUP BY s.id, s.title
      ORDER BY response_count DESC
      LIMIT ${safeLimit}
    `);
    
    return rows.map(row => ({
      name: row.title.length > 15 ? row.title.substring(0, 15) + '...' : row.title,
      value: row.response_count,
      fullName: row.title
    }));
  }

  // 获取问卷的选择题列表
  static async getSurveyQuestions(surveyId) {
    const [rows] = await db.execute(`
      SELECT 
        q.id,
        q.question_text,
        q.order_index,
        q.question_type
      FROM questions q
      WHERE q.survey_id = ? AND (q.question_type = 'single_choice' OR q.question_type = 'multiple_choice')
      ORDER BY q.order_index
    `, [surveyId]);
    
    // 获取每个问题的选项
    const questionsWithOptions = [];
    for (const row of rows) {
      const [options] = await db.execute(`
        SELECT 
          o.id,
          o.option_text,
          o.order_index,
          COALESCE(COUNT(a.id), 0) as value
        FROM options o
        LEFT JOIN answers a ON o.id = a.option_id AND EXISTS (
          SELECT 1 FROM user_survey_responses usr 
          WHERE usr.user_id = a.user_id 
          AND usr.survey_id = ? 
          AND usr.status = 'completed'
        )
        WHERE o.question_id = ?
        GROUP BY o.id, o.option_text, o.order_index
        ORDER BY o.order_index
      `, [surveyId, row.id]);
      
      questionsWithOptions.push({
        id: row.id,
        text: row.question_text,
        order_index: row.order_index,
        question_type: row.question_type,
        options: options.map(option => ({
          id: option.id,
          text: option.option_text,
          value: option.value
        }))
      });
    }
    
    return questionsWithOptions;
  }

  // 获取特定选择题的选项统计可视化数据（饼图格式）
  static async getQuestionOptionChartData(surveyId, questionId) {
    const [rows] = await db.execute(`
      SELECT 
        q.id as question_id,
        q.question_text,
        o.id as option_id,
        o.option_text,
        COALESCE(COUNT(a.id), 0) as count
      FROM questions q
      LEFT JOIN options o ON q.id = o.question_id
      LEFT JOIN answers a ON o.id = a.option_id AND EXISTS (
        SELECT 1 FROM user_survey_responses usr 
        WHERE usr.user_id = a.user_id 
        AND usr.survey_id = a.survey_id 
        AND usr.survey_id = ? 
        AND usr.status = 'completed'
      )
      WHERE q.survey_id = ? AND q.id = ? AND (q.question_type = 'single_choice' OR q.question_type = 'multiple_choice')
      GROUP BY q.id, o.id
      ORDER BY o.order_index
    `, [surveyId, surveyId, questionId]);
    
    if (rows.length === 0) {
      return {
        question_text: '暂无选择题数据',
        options: []
      };
    }
    
    // 获取该选择题的所有选项
    const questionOptions = rows.map(row => ({
      name: row.option_text,
      value: row.count,
      optionId: row.option_id
    }));
    
    return {
      question_text: rows[0].question_text,
      options: questionOptions
    };
  }

  // 获取选择特定选项的用户列表
  static async getOptionUsers(surveyId, questionId, optionId, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    // 先获取总数
    const [totalCount] = await db.execute(`
      SELECT COUNT(*) as total
      FROM users u
      JOIN answers a ON u.id = a.user_id
      JOIN user_survey_responses usr ON u.id = usr.user_id AND a.survey_id = usr.survey_id
      WHERE a.survey_id = ? AND a.question_id = ? AND a.option_id = ? AND usr.status = 'completed'
    `, [surveyId, questionId, optionId]);
    
    // 获取用户列表
    const [users] = await db.execute(`
      SELECT 
        u.id,
        u.username,
        u.email,
        a.answered_at
      FROM users u
      JOIN answers a ON u.id = a.user_id
      JOIN user_survey_responses usr ON u.id = usr.user_id AND a.survey_id = usr.survey_id
      WHERE a.survey_id = ? AND a.question_id = ? AND a.option_id = ? AND usr.status = 'completed'
      ORDER BY a.answered_at DESC
      LIMIT ${offset}, ${limit}
    `, [surveyId, questionId, optionId]);
    
    return {
      users,
      total: totalCount[0].total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(totalCount[0].total / pageSize)
    };
  }
}

module.exports = Survey; 