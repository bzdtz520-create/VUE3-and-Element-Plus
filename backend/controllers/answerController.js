const Answer = require('../models/Answer');

// 开始回答问卷
exports.startSurvey = async (req, res) => {
  try {
    const { surveyId } = req.params;
    const userId = req.user.userId;

    // 检查是否已经完成过这个问卷
    const hasCompleted = await Answer.hasUserCompletedSurvey(userId, surveyId);
    if (hasCompleted) {
      return res.status(400).json({ message: '您已经完成过这个问卷' });
    }

    await Answer.startSurvey(userId, surveyId);
    res.json({ message: '开始回答问卷' });
  } catch (error) {
    console.error('开始回答问卷错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 提交答案
exports.submitAnswer = async (req, res) => {
  try {
    const { surveyId, questionId } = req.params;
    const { optionId, textAnswer, is_multiple_choice } = req.body;
    const userId = req.user.userId;

    await Answer.submitAnswer({
      user_id: userId,
      survey_id: surveyId,
      question_id: questionId,
      option_id: optionId,
      text_answer: textAnswer,
      is_multiple_choice: is_multiple_choice
    });

    res.json({ message: '答案提交成功' });
  } catch (error) {
    console.error('提交答案错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 完成问卷
exports.completeSurvey = async (req, res) => {
  try {
    const { surveyId } = req.params;
    const userId = req.user.userId;

    await Answer.completeSurvey(userId, surveyId);
    res.json({ message: '问卷完成' });
  } catch (error) {
    console.error('完成问卷错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取用户的问卷回答
exports.getUserSurveyAnswers = async (req, res) => {
  try {
    const { surveyId } = req.params;
    const userId = req.user.userId;

    const answers = await Answer.getUserSurveyAnswers(userId, surveyId);
    res.json(answers);
  } catch (error) {
    console.error('获取用户问卷回答错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取用户已完成的问卷
exports.getUserCompletedSurveys = async (req, res) => {
  try {
    const userId = req.user.userId;
    const surveys = await Answer.getUserCompletedSurveys(userId);
    res.json(surveys);
  } catch (error) {
    console.error('获取用户已完成问卷错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 检查用户是否已完成问卷
exports.checkSurveyCompletion = async (req, res) => {
  try {
    const { surveyId } = req.params;
    const userId = req.user.userId;

    const hasCompleted = await Answer.hasUserCompletedSurvey(userId, surveyId);
    res.json({ hasCompleted });
  } catch (error) {
    console.error('检查问卷完成状态错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 清空用户对特定问题的所有答案
exports.clearQuestionAnswers = async (req, res) => {
  try {
    const { surveyId, questionId } = req.params;
    const userId = req.user.userId;

    await Answer.clearQuestionAnswers(userId, surveyId, questionId);
    res.json({ message: '答案清空成功' });
  } catch (error) {
    console.error('清空问题答案错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
}; 