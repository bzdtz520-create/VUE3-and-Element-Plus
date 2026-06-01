const express = require('express');
const router = express.Router();
const answerController = require('../controllers/answerController');
const { authenticateToken } = require('../middleware/auth');

/**
 * @swagger
 * /api/answers/{surveyId}/start:
 *   post:
 *     summary: 开始回答问卷
 *     tags: [答案管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: surveyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *     responses:
 *       200:
 *         description: 开始成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: 请求失败
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/:surveyId/start', authenticateToken, answerController.startSurvey);

/**
 * @swagger
 * /api/answers/{surveyId}/questions/{questionId}/answer:
 *   post:
 *     summary: 提交答案
 *     tags: [答案管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: surveyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问题ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               optionId:
 *                 type: integer
 *                 description: 选项ID（选择题）
 *               textAnswer:
 *                 type: string
 *                 description: 文本答案（问答题）
 *               is_multiple_choice:
 *                 type: boolean
 *                 description: 是否为多选题
 *     responses:
 *       200:
 *         description: 提交成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: 请求参数错误
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/:surveyId/questions/:questionId/answer', authenticateToken, answerController.submitAnswer);

/**
 * @swagger
 * /api/answers/{surveyId}/complete:
 *   post:
 *     summary: 完成问卷
 *     tags: [答案管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: surveyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *     responses:
 *       200:
 *         description: 完成成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: 请求失败
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/:surveyId/complete', authenticateToken, answerController.completeSurvey);

/**
 * @swagger
 * /api/answers/{surveyId}/user-answers:
 *   get:
 *     summary: 获取用户的问卷回答
 *     tags: [答案管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: surveyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   question_id:
 *                     type: integer
 *                   question_text:
 *                     type: string
 *                   question_type:
 *                     type: string
 *                   answered_at:
 *                     type: string
 *                     format: date-time
 *                   text_answer:
 *                     type: string
 *                   selected_options:
 *                     type: array
 *                     items:
 *                       $ref: '#/components/schemas/Option'
 *       404:
 *         description: 问卷不存在
 */
router.get('/:surveyId/user-answers', authenticateToken, answerController.getUserSurveyAnswers);

/**
 * @swagger
 * /api/answers/user/completed:
 *   get:
 *     summary: 获取用户已完成的问卷
 *     tags: [答案管理]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Survey'
 */
router.get('/user/completed', authenticateToken, answerController.getUserCompletedSurveys);

/**
 * @swagger
 * /api/answers/{surveyId}/completion-status:
 *   get:
 *     summary: 检查用户是否已完成问卷
 *     tags: [答案管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: surveyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *     responses:
 *       200:
 *         description: 检查成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 hasCompleted:
 *                   type: boolean
 *                   description: 是否已完成
 */
router.get('/:surveyId/completion-status', authenticateToken, answerController.checkSurveyCompletion);

/**
 * @swagger
 * /api/answers/{surveyId}/questions/{questionId}:
 *   delete:
 *     summary: 清空用户对特定问题的所有答案
 *     tags: [答案管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: surveyId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问题ID
 *     responses:
 *       200:
 *         description: 清空成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: 答案不存在
 */
router.delete('/:surveyId/questions/:questionId', authenticateToken, answerController.clearQuestionAnswers);

module.exports = router; 