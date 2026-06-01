const express = require('express');
const router = express.Router();
const surveyController = require('../controllers/surveyController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

/**
 * @swagger
 * /api/surveys/dashboard/stats:
 *   get:
 *     summary: 获取仪表盘统计数据
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalSurveys:
 *                   type: integer
 *                   description: 总问卷数
 *                 totalUsers:
 *                   type: integer
 *                   description: 总用户数
 *                 totalResponses:
 *                   type: integer
 *                   description: 总回答数
 *                 activeSurveys:
 *                   type: integer
 *                   description: 活跃问卷数
 */
router.get('/dashboard/stats', authenticateToken, requireAdmin, surveyController.getDashboardStats);

/**
 * @swagger
 * /api/surveys/active:
 *   get:
 *     summary: 获取活跃问卷列表
 *     tags: [问卷管理]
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
router.get('/active', authenticateToken, surveyController.getActiveSurveys);

/**
 * @swagger
 * /api/surveys:
 *   get:
 *     summary: 获取所有问卷（管理员）
 *     tags: [问卷管理]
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
router.get('/', authenticateToken, requireAdmin, surveyController.getAllSurveys);

/**
 * @swagger
 * /api/surveys/{id}:
 *   get:
 *     summary: 获取问卷详情
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               allOf:
 *                 - $ref: '#/components/schemas/Survey'
 *                 - type: object
 *                   properties:
 *                     questions:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Question'
 *       404:
 *         description: 问卷不存在
 */
router.get('/:id', authenticateToken, surveyController.getSurveyById);

/**
 * @swagger
 * /api/surveys:
 *   post:
 *     summary: 创建问卷（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - questions
 *             properties:
 *               title:
 *                 type: string
 *                 description: 问卷标题
 *               description:
 *                 type: string
 *                 description: 问卷描述
 *               questions:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/Question'
 *     responses:
 *       201:
 *         description: 创建成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 surveyId:
 *                   type: integer
 */
router.post('/', authenticateToken, requireAdmin, surveyController.createSurvey);

/**
 * @swagger
 * /api/surveys/{id}/status:
 *   put:
 *     summary: 更新问卷状态（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [draft, active, closed]
 *                 description: 问卷状态
 *     responses:
 *       200:
 *         description: 更新成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: 问卷不存在
 */
router.put('/:id/status', authenticateToken, requireAdmin, surveyController.updateSurveyStatus);

/**
 * @swagger
 * /api/surveys/{id}:
 *   delete:
 *     summary: 删除问卷（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *     responses:
 *       200:
 *         description: 删除成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: 问卷不存在
 */
router.delete('/:id', authenticateToken, requireAdmin, surveyController.deleteSurvey);

/**
 * @swagger
 * /api/surveys/{id}/statistics:
 *   get:
 *     summary: 获取问卷统计（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               type: object
 *               properties:
 *                 totalResponses:
 *                   type: integer
 *                   description: 总回答数
 *                 completionRate:
 *                   type: number
 *                   description: 完成率
 *                 questions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       question_id:
 *                         type: integer
 *                       question_text:
 *                         type: string
 *                       question_type:
 *                         type: string
 *                       response_count:
 *                         type: integer
 *       404:
 *         description: 问卷不存在
 */
router.get('/:id/statistics', authenticateToken, requireAdmin, surveyController.getSurveyStatistics);

/**
 * @swagger
 * /api/surveys/{id}/responses:
 *   get:
 *     summary: 获取问卷回答列表（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *                   username:
 *                     type: string
 *                   email:
 *                     type: string
 *                   answers:
 *                     type: object
 *                     additionalProperties: true
 *       404:
 *         description: 问卷不存在
 */
router.get('/:id/responses', authenticateToken, requireAdmin, surveyController.getSurveyResponses);

/**
 * @swagger
 * /api/surveys/{id}/qrcode:
 *   get:
 *     summary: 生成问卷二维码
 *     tags: [问卷管理]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 问卷ID
 *     responses:
 *       200:
 *         description: 生成成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 qrCode:
 *                   type: string
 *                   description: 二维码图片的base64数据
 *                 surveyUrl:
 *                   type: string
 *                   description: 问卷访问链接
 *                 surveyTitle:
 *                   type: string
 *                   description: 问卷标题
 *       404:
 *         description: 问卷不存在
 */
router.get('/:id/qrcode', surveyController.generateQRCode);

/**
 * @swagger
 * /api/surveys/charts/response-count:
 *   get:
 *     summary: 获取问卷回答人数可视化数据（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: 限制返回数量
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 chartData:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       value:
 *                         type: integer
 *                       fullName:
 *                         type: string
 */
router.get('/charts/response-count', authenticateToken, requireAdmin, surveyController.getSurveyResponseChart);

/**
 * @swagger
 * /api/surveys/{surveyId}/questions:
 *   get:
 *     summary: 获取问卷的选择题列表（管理员）
 *     tags: [问卷管理]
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
 *               type: object
 *               properties:
 *                 questions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       text:
 *                         type: string
 *                       order_index:
 *                         type: integer
 *                       question_type:
 *                         type: string
 *       404:
 *         description: 问卷不存在
 */
router.get('/:surveyId/questions', authenticateToken, requireAdmin, surveyController.getSurveyQuestions);

/**
 * @swagger
 * /api/surveys/{surveyId}/questions/{questionId}/charts:
 *   get:
 *     summary: 获取特定选择题的选项统计可视化数据（管理员）
 *     tags: [问卷管理]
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
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 questionData:
 *                   type: object
 *                   properties:
 *                     question_text:
 *                       type: string
 *                     options:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           value:
 *                             type: integer
 *                           optionId:
 *                             type: integer
 *       404:
 *         description: 问卷或问题不存在
 */
router.get('/:surveyId/questions/:questionId/charts', authenticateToken, requireAdmin, surveyController.getQuestionOptionChart);

/**
 * @swagger
 * /api/surveys/{surveyId}/questions/{questionId}/options/{optionId}/users:
 *   get:
 *     summary: 获取选择特定选项的用户列表（管理员）
 *     tags: [问卷管理]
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
 *       - in: path
 *         name: optionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 选项ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: 页码
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 10
 *         description: 每页数量
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       username:
 *                         type: string
 *                       email:
 *                         type: string
 *                       answered_at:
 *                         type: string
 *                         format: date-time
 *                 total:
 *                   type: integer
 *                   description: 总用户数
 *                 page:
 *                   type: integer
 *                   description: 当前页
 *                 pageSize:
 *                   type: integer
 *                   description: 每页数量
 *                 totalPages:
 *                   type: integer
 *                   description: 总页数
 *       404:
 *         description: 问卷、问题或选项不存在
 */
router.get('/:surveyId/questions/:questionId/options/:optionId/users', authenticateToken, requireAdmin, surveyController.getOptionUsers);

/**
 * @swagger
 * /api/surveys/charts/trend:
 *   get:
 *     summary: 获取问卷填写趋势可视化数据（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: 开始日期
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: 结束日期
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 chartData:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                       value:
 *                         type: integer
 */
router.get('/charts/trend', authenticateToken, requireAdmin, surveyController.getSurveyTrendChart);

/**
 * @swagger
 * /api/surveys/charts/question-types:
 *   get:
 *     summary: 获取题型分布可视化数据（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: 开始日期
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: 结束日期
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 chartData:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       value:
 *                         type: integer
 */
router.get('/charts/question-types', authenticateToken, requireAdmin, surveyController.getQuestionTypeChart);

/**
 * @swagger
 * /api/surveys/charts/user-activity:
 *   get:
 *     summary: 获取用户活跃度可视化数据（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: 开始日期
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: 结束日期
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 chartData:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       value:
 *                         type: integer
 */
router.get('/charts/user-activity', authenticateToken, requireAdmin, surveyController.getUserActivityChart);

/**
 * @swagger
 * /api/surveys/charts/overview:
 *   get:
 *     summary: 获取统计概览数据（管理员）
 *     tags: [问卷管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: 开始日期
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: 结束日期
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalSurveys:
 *                   type: integer
 *                 totalResponses:
 *                   type: integer
 *                 totalUsers:
 *                   type: integer
 *                 avgCompletionRate:
 *                   type: number
 */
router.get('/charts/overview', authenticateToken, requireAdmin, surveyController.getOverviewData);

module.exports = router; 