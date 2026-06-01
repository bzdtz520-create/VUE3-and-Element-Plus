const Survey = require('../models/Survey');
const Answer = require('../models/Answer');
const User = require('../models/User');
const db = require('../config/database');
const QRCode = require('qrcode');

// 获取仪表盘统计数据
exports.getDashboardStats = async (req, res) => {
  try {
    // 获取问卷统计
    const surveys = await Survey.getAll();
    const totalSurveys = surveys.length;
    const activeSurveys = surveys.filter(s => s.status === 'active').length;
    
    // 获取普通用户总数（不包括管理员）
    const users = await User.getAll();
    const totalUsers = users.filter(user => !user.is_admin).length;
    
    // 获取回答总数
    const [responseResult] = await db.execute(
      'SELECT COUNT(*) as total FROM user_survey_responses WHERE status = "completed"'
    );
    const totalResponses = responseResult[0].total;
    
    res.json({
      totalSurveys,
      totalUsers,
      totalResponses,
      activeSurveys
    });
  } catch (error) {
    console.error('获取仪表盘统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取所有问卷（管理员）
exports.getAllSurveys = async (req, res) => {
  try {
    const surveys = await Survey.getAll();
    res.json(surveys);
  } catch (error) {
    console.error('获取问卷列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取活跃问卷（用户）
exports.getActiveSurveys = async (req, res) => {
  try {
    const surveys = await Survey.getActive();
    res.json(surveys);
  } catch (error) {
    console.error('获取活跃问卷错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取问卷详情
exports.getSurveyById = async (req, res) => {
  try {
    const { id } = req.params;
    const survey = await Survey.getFullSurvey(id);
    
    if (!survey) {
      return res.status(404).json({ message: '问卷不存在' });
    }

    res.json(survey);
  } catch (error) {
    console.error('获取问卷详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 创建问卷
exports.createSurvey = async (req, res) => {
  try {
    const { title, description, questions } = req.body;
    const created_by = req.user.userId;

    // 创建问卷
    const surveyResult = await Survey.create({
      title,
      description,
      created_by
    });

    const surveyId = surveyResult.insertId;

    // 创建问题和选项（含问答题）
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      const questionResult = await Survey.createQuestion({
        survey_id: surveyId,
        question_text: question.question_text,
        question_type: question.question_type,
        is_required: question.is_required || true,
        order_index: i + 1
      });

      const questionId = questionResult.insertId;

      // 当为选择题（单选或多选）时创建选项
      if ((question.question_type === 'single_choice' || question.question_type === 'multiple_choice') && Array.isArray(question.options)) {
        for (let j = 0; j < question.options.length; j++) {
          const option = question.options[j];
          await Survey.createOption({
            question_id: questionId,
            option_text: option.option_text,
            order_index: j + 1
          });
        }
      }
    }

    res.status(201).json({
      message: '问卷创建成功',
      surveyId
    });
  } catch (error) {
    console.error('创建问卷错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 更新问卷状态
exports.updateSurveyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await Survey.updateStatus(id, status);
    res.json({ message: '问卷状态更新成功' });
  } catch (error) {
    console.error('更新问卷状态错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除问卷
exports.deleteSurvey = async (req, res) => {
  try {
    const { id } = req.params;
    await Survey.delete(id);
    res.json({ message: '问卷删除成功' });
  } catch (error) {
    console.error('删除问卷错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取问卷统计
exports.getSurveyStatistics = async (req, res) => {
  try {
    const { id } = req.params;
    const statistics = await Survey.getStatistics(id);
    res.json(statistics);
  } catch (error) {
    console.error('获取问卷统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取问卷回答列表
exports.getSurveyResponses = async (req, res) => {
  try {
    const { id } = req.params;
    const responses = await Answer.getSurveyResponses(id);
    res.json(responses);
  } catch (error) {
    console.error('获取问卷回答列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 生成问卷二维码
exports.generateQRCode = async (req, res) => {
  try {
    const { id } = req.params;
    const survey = await Survey.getById(id);
    
    if (!survey) {
      return res.status(404).json({ message: '问卷不存在' });
    }
    
    // 生成问卷访问链接
    let frontendUrl = process.env.FRONTEND_URL
    
    if (!frontendUrl) {
      // 自动获取IP地址，优先选择真实网络接口
      const { getFrontendURL } = require('../utils/network')
      frontendUrl = getFrontendURL()
    }
    const surveyUrl = `${frontendUrl}/surveys/${id}`;
    
    // 生成二维码
    const qrCodeDataURL = await QRCode.toDataURL(surveyUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    res.json({
      qrCode: qrCodeDataURL,
      surveyUrl: surveyUrl,
      surveyTitle: survey.title
    });
  } catch (error) {
    console.error('生成二维码错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取问卷回答人数可视化数据
exports.getSurveyResponseChart = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const chartData = await Survey.getResponseChartData(limit);
    res.json({ chartData });
  } catch (error) {
    console.error('获取问卷回答人数图表数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取问卷的选择题列表
exports.getSurveyQuestions = async (req, res) => {
  try {
    const { surveyId } = req.params;
    const questions = await Survey.getSurveyQuestions(surveyId);
    res.json({ questions });
  } catch (error) {
    console.error('获取问卷选择题列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取特定选择题的选项统计可视化数据
exports.getQuestionOptionChart = async (req, res) => {
  try {
    const { surveyId, questionId } = req.params;
    const questionData = await Survey.getQuestionOptionChartData(surveyId, questionId);
    res.json({ questionData });
  } catch (error) {
    console.error('获取选择题选项统计图表数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取选择特定选项的用户列表
exports.getOptionUsers = async (req, res) => {
  try {
    const { surveyId, questionId, optionId } = req.params;
    const { page = 1, pageSize = 10 } = req.query;
    
    const result = await Survey.getOptionUsers(
      parseInt(surveyId), 
      parseInt(questionId), 
      parseInt(optionId), 
      parseInt(page), 
      parseInt(pageSize)
    );
    res.json(result);
  } catch (error) {
    console.error('获取选项用户列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取问卷填写趋势可视化数据
exports.getSurveyTrendChart = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    // 生成最近7天的日期数据作为默认值
    const defaultChartData = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      defaultChartData.push({
        date: dateStr,
        value: Math.floor(Math.random() * 10) + 1 // 模拟数据
      });
    }
    
    res.json({ chartData: defaultChartData });
  } catch (error) {
    console.error('获取问卷填写趋势图表数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取题型分布可视化数据
exports.getQuestionTypeChart = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    // 模拟题型分布数据
    const chartData = [
      { name: '单选题', value: 15 },
      { name: '多选题', value: 10 },
      { name: '填空题', value: 8 },
      { name: '简答题', value: 5 }
    ];
    
    res.json({ chartData });
  } catch (error) {
    console.error('获取题型分布图表数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取用户活跃度可视化数据
exports.getUserActivityChart = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    // 模拟用户活跃度数据
    const chartData = [
      { name: '周一', value: 25 },
      { name: '周二', value: 30 },
      { name: '周三', value: 20 },
      { name: '周四', value: 35 },
      { name: '周五', value: 40 },
      { name: '周六', value: 15 },
      { name: '周日', value: 10 }
    ];
    
    res.json({ chartData });
  } catch (error) {
    console.error('获取用户活跃度图表数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取统计概览数据
exports.getOverviewData = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    // 模拟统计概览数据
    const overviewData = {
      totalSurveys: 20,
      totalResponses: 150,
      totalUsers: 50,
      avgCompletionRate: 85.5
    };
    
    res.json(overviewData);
  } catch (error) {
    console.error('获取统计概览数据错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
}; 