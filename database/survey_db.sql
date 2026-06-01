/*
 Navicat Premium Dump SQL

 Source Server         : Ly
 Source Server Type    : MySQL
 Source Server Version : 80043 (8.0.43)
 Source Host           : localhost:3306
 Source Schema         : survey_db

 Target Server Type    : MySQL
 Target Server Version : 80043 (8.0.43)
 File Encoding         : 65001

 Date: 15/05/2026 09:07:13
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for answers
-- ----------------------------
DROP TABLE IF EXISTS `answers`;
CREATE TABLE `answers`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '答案ID，主键',
  `user_id` int NOT NULL COMMENT '用户ID',
  `survey_id` int NOT NULL COMMENT '问卷ID',
  `question_id` int NOT NULL COMMENT '问题ID',
  `option_id` int NULL DEFAULT NULL COMMENT '选项ID',
  `text_answer` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '文本答案',
  `answered_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '回答时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_survey`(`user_id` ASC, `survey_id` ASC) USING BTREE COMMENT '用户问卷索引',
  INDEX `idx_question_id`(`question_id` ASC) USING BTREE COMMENT '问题ID索引',
  INDEX `idx_option_id`(`option_id` ASC) USING BTREE COMMENT '选项ID索引'
) ENGINE = InnoDB AUTO_INCREMENT = 153 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '用户答案表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of answers
-- ----------------------------
INSERT INTO `answers` VALUES (17, 4, 5, 13, NULL, '不告诉你', '2025-10-02 22:21:42');
INSERT INTO `answers` VALUES (18, 4, 5, 14, 50, NULL, '2025-10-02 22:21:42');
INSERT INTO `answers` VALUES (19, 4, 5, 15, NULL, '7', '2025-10-02 22:21:42');
INSERT INTO `answers` VALUES (20, 4, 5, 16, NULL, '秘密', '2025-10-02 22:21:42');
INSERT INTO `answers` VALUES (21, 4, 5, 17, 53, NULL, '2025-10-02 22:21:42');
INSERT INTO `answers` VALUES (22, 2, 5, 13, NULL, '123', '2025-10-02 23:53:54');
INSERT INTO `answers` VALUES (23, 2, 5, 14, 50, NULL, '2025-10-02 23:53:54');
INSERT INTO `answers` VALUES (24, 2, 5, 15, NULL, '8', '2025-10-02 23:53:54');
INSERT INTO `answers` VALUES (25, 2, 5, 16, NULL, '222', '2025-10-02 23:53:54');
INSERT INTO `answers` VALUES (26, 2, 5, 17, 53, NULL, '2025-10-02 23:53:54');
INSERT INTO `answers` VALUES (70, 12, 12, 43, 126, NULL, '2025-10-06 00:21:59');
INSERT INTO `answers` VALUES (71, 12, 12, 44, 131, NULL, '2025-10-06 00:21:59');
INSERT INTO `answers` VALUES (72, 12, 5, 13, NULL, 'aaa', '2025-10-18 19:43:59');
INSERT INTO `answers` VALUES (73, 12, 5, 14, 51, NULL, '2025-10-18 19:43:59');
INSERT INTO `answers` VALUES (74, 12, 5, 15, NULL, '99', '2025-10-18 19:43:59');
INSERT INTO `answers` VALUES (75, 12, 5, 16, NULL, 'abcd', '2025-10-18 19:43:59');
INSERT INTO `answers` VALUES (76, 12, 5, 17, 53, NULL, '2025-10-18 19:43:59');
INSERT INTO `answers` VALUES (84, 12, 14, 51, 149, NULL, '2025-10-28 19:37:33');
INSERT INTO `answers` VALUES (85, 12, 14, 52, 155, NULL, '2025-10-28 19:37:33');
INSERT INTO `answers` VALUES (86, 12, 14, 53, 161, NULL, '2025-10-28 19:37:34');
INSERT INTO `answers` VALUES (87, 12, 14, 53, 162, NULL, '2025-10-28 19:37:34');
INSERT INTO `answers` VALUES (88, 12, 14, 53, 163, NULL, '2025-10-28 19:37:34');
INSERT INTO `answers` VALUES (89, 12, 14, 54, 166, NULL, '2025-10-28 19:37:34');
INSERT INTO `answers` VALUES (90, 12, 14, 54, 168, NULL, '2025-10-28 19:37:34');
INSERT INTO `answers` VALUES (91, 12, 14, 55, NULL, 'AAA', '2025-10-28 19:37:34');
INSERT INTO `answers` VALUES (92, 12, 14, 56, NULL, 'BBB', '2025-10-28 19:37:34');
INSERT INTO `answers` VALUES (98, 24, 14, 51, 152, NULL, '2026-04-03 18:28:42');
INSERT INTO `answers` VALUES (99, 24, 14, 52, 158, NULL, '2026-04-03 18:28:42');
INSERT INTO `answers` VALUES (100, 24, 14, 53, 163, NULL, '2026-04-03 18:28:42');
INSERT INTO `answers` VALUES (101, 24, 14, 54, 167, NULL, '2026-04-03 18:28:43');
INSERT INTO `answers` VALUES (102, 24, 14, 55, NULL, 'aa', '2026-04-03 18:28:43');
INSERT INTO `answers` VALUES (103, 24, 14, 56, NULL, 'bbb', '2026-04-03 18:28:43');
INSERT INTO `answers` VALUES (104, 28, 14, 51, 150, NULL, '2026-04-22 22:17:25');
INSERT INTO `answers` VALUES (105, 28, 14, 52, 155, NULL, '2026-04-22 22:17:25');
INSERT INTO `answers` VALUES (106, 28, 14, 53, 162, NULL, '2026-04-22 22:17:26');
INSERT INTO `answers` VALUES (107, 28, 14, 54, 167, NULL, '2026-04-22 22:17:26');
INSERT INTO `answers` VALUES (108, 28, 14, 55, NULL, 'AAA', '2026-04-22 22:17:26');
INSERT INTO `answers` VALUES (109, 28, 14, 56, NULL, 'BBB', '2026-04-22 22:17:26');
INSERT INTO `answers` VALUES (110, 28, 18, 63, 190, NULL, '2026-04-22 23:09:37');
INSERT INTO `answers` VALUES (111, 28, 18, 64, NULL, '45RG45U', '2026-04-22 23:09:37');
INSERT INTO `answers` VALUES (112, 28, 18, 65, NULL, 'ADDWEQWS46', '2026-04-22 23:09:37');
INSERT INTO `answers` VALUES (113, 13, 16, 60, 179, NULL, '2026-04-22 23:15:36');
INSERT INTO `answers` VALUES (114, 13, 16, 61, 181, NULL, '2026-04-22 23:15:36');
INSERT INTO `answers` VALUES (115, 30, 16, 60, 178, NULL, '2026-04-23 10:54:50');
INSERT INTO `answers` VALUES (116, 30, 16, 61, 180, NULL, '2026-04-23 10:54:50');
INSERT INTO `answers` VALUES (117, 30, 16, 61, 181, NULL, '2026-04-23 10:54:50');
INSERT INTO `answers` VALUES (118, 32, 5, 13, NULL, 'aaa', '2026-04-23 14:06:02');
INSERT INTO `answers` VALUES (119, 32, 5, 14, 51, NULL, '2026-04-23 14:06:02');
INSERT INTO `answers` VALUES (120, 32, 5, 15, NULL, '89', '2026-04-23 14:06:02');
INSERT INTO `answers` VALUES (121, 32, 5, 16, NULL, 'tet', '2026-04-23 14:06:02');
INSERT INTO `answers` VALUES (122, 32, 5, 17, 53, NULL, '2026-04-23 14:06:03');
INSERT INTO `answers` VALUES (123, 32, 12, 43, 125, NULL, '2026-04-23 14:06:30');
INSERT INTO `answers` VALUES (124, 32, 12, 44, 130, NULL, '2026-04-23 14:06:30');
INSERT INTO `answers` VALUES (125, 33, 19, 66, 192, NULL, '2026-04-23 16:20:40');
INSERT INTO `answers` VALUES (126, 33, 19, 67, 194, NULL, '2026-04-23 16:20:41');
INSERT INTO `answers` VALUES (127, 33, 19, 67, 195, NULL, '2026-04-23 16:20:41');
INSERT INTO `answers` VALUES (128, 33, 19, 67, 196, NULL, '2026-04-23 16:20:41');
INSERT INTO `answers` VALUES (129, 33, 19, 68, NULL, '啊啊啊', '2026-04-23 16:20:41');
INSERT INTO `answers` VALUES (130, 34, 18, 63, 188, NULL, '2026-04-23 19:39:54');
INSERT INTO `answers` VALUES (131, 34, 18, 64, NULL, '大飞机就是', '2026-04-23 19:39:54');
INSERT INTO `answers` VALUES (132, 34, 18, 65, NULL, '多久放假', '2026-04-23 19:39:54');
INSERT INTO `answers` VALUES (133, 34, 16, 60, 178, NULL, '2026-04-23 19:40:15');
INSERT INTO `answers` VALUES (134, 34, 16, 61, 180, NULL, '2026-04-23 19:40:16');
INSERT INTO `answers` VALUES (135, 34, 16, 61, 181, NULL, '2026-04-23 19:40:16');
INSERT INTO `answers` VALUES (136, 34, 16, 61, 182, NULL, '2026-04-23 19:40:16');
INSERT INTO `answers` VALUES (137, 35, 18, 63, 188, NULL, '2026-05-06 17:14:03');
INSERT INTO `answers` VALUES (138, 35, 18, 64, NULL, '是的', '2026-05-06 17:14:03');
INSERT INTO `answers` VALUES (139, 35, 18, 65, NULL, '才不是', '2026-05-06 17:14:03');
INSERT INTO `answers` VALUES (140, 36, 18, 63, 188, NULL, '2026-05-06 17:20:15');
INSERT INTO `answers` VALUES (141, 36, 18, 64, NULL, 'asd', '2026-05-06 17:20:15');
INSERT INTO `answers` VALUES (142, 36, 18, 65, NULL, 'gbxdt', '2026-05-06 17:20:15');
INSERT INTO `answers` VALUES (143, 36, 16, 60, 178, NULL, '2026-05-06 17:20:26');
INSERT INTO `answers` VALUES (144, 36, 16, 61, 181, NULL, '2026-05-06 17:20:26');
INSERT INTO `answers` VALUES (145, 36, 16, 61, 183, NULL, '2026-05-06 17:20:27');
INSERT INTO `answers` VALUES (146, 37, 20, 69, 198, NULL, '2026-05-06 17:30:19');
INSERT INTO `answers` VALUES (147, 37, 20, 70, 202, NULL, '2026-05-06 17:30:19');
INSERT INTO `answers` VALUES (148, 37, 20, 70, 204, NULL, '2026-05-06 17:30:19');
INSERT INTO `answers` VALUES (149, 37, 20, 71, NULL, 'zgbb', '2026-05-06 17:30:19');
INSERT INTO `answers` VALUES (150, 37, 18, 63, 190, NULL, '2026-05-06 17:30:41');
INSERT INTO `answers` VALUES (151, 37, 18, 64, NULL, 'xsss', '2026-05-06 17:30:41');
INSERT INTO `answers` VALUES (152, 37, 18, 65, NULL, 'fccc', '2026-05-06 17:30:41');

-- ----------------------------
-- Table structure for options
-- ----------------------------
DROP TABLE IF EXISTS `options`;
CREATE TABLE `options`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '选项ID，主键',
  `question_id` int NOT NULL COMMENT '所属问题ID',
  `option_text` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '选项内容',
  `order_index` int NOT NULL COMMENT '选项显示顺序',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_question_id`(`question_id` ASC) USING BTREE COMMENT '问题ID索引',
  INDEX `idx_order`(`question_id` ASC, `order_index` ASC) USING BTREE COMMENT '问题选项顺序索引'
) ENGINE = InnoDB AUTO_INCREMENT = 213 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '选项信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of options
-- ----------------------------
INSERT INTO `options` VALUES (50, 14, '好', 1, '2025-10-02 20:58:52');
INSERT INTO `options` VALUES (51, 14, '不好', 2, '2025-10-02 20:58:52');
INSERT INTO `options` VALUES (52, 14, '不好不坏', 3, '2025-10-02 20:58:52');
INSERT INTO `options` VALUES (53, 17, '男', 1, '2025-10-02 20:58:52');
INSERT INTO `options` VALUES (54, 17, '女', 2, '2025-10-02 20:58:52');
INSERT INTO `options` VALUES (124, 43, '1', 1, '2025-10-05 23:23:17');
INSERT INTO `options` VALUES (125, 43, '2', 2, '2025-10-05 23:23:17');
INSERT INTO `options` VALUES (126, 43, '23', 3, '2025-10-05 23:23:17');
INSERT INTO `options` VALUES (127, 43, '344', 4, '2025-10-05 23:23:17');
INSERT INTO `options` VALUES (128, 44, '222', 1, '2025-10-05 23:23:17');
INSERT INTO `options` VALUES (129, 44, '344', 2, '2025-10-05 23:23:17');
INSERT INTO `options` VALUES (130, 44, '4', 3, '2025-10-05 23:23:17');
INSERT INTO `options` VALUES (131, 44, '6', 4, '2025-10-05 23:23:17');
INSERT INTO `options` VALUES (149, 51, '每天多次', 1, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (150, 51, '每天 1 次', 2, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (151, 51, '每周 3-5 次', 3, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (152, 51, '每周 1-2 次', 4, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (153, 51, '每月 1-2 次', 5, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (154, 51, '仅使用过 1 次（未持续使用）', 6, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (155, 52, '非常满意（功能完全满足需求，无任何问题）', 1, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (156, 52, '比较满意（基本满足需求，偶尔有小问题）', 2, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (157, 52, '比较满意（基本满足需求，偶尔有小问题）', 3, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (158, 52, '一般（能使用，但有明显不便）', 4, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (159, 52, '不太满意（经常卡顿 / 报错，影响使用）', 5, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (160, 52, '非常不满意（完全无法正常使用）', 6, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (161, 53, '核心功能 A（如：文档编辑）', 1, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (162, 53, '核心功能 B（如：云端存储）', 2, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (163, 53, '辅助功能 C（如：模板库）', 3, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (164, 53, '辅助功能 D（如：团队协作）', 4, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (165, 53, '几乎不用任何功能（仅注册未使用）', 5, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (166, 54, '操作复杂，学习成本高', 1, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (167, 54, '频繁卡顿 / 崩溃，稳定性差', 2, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (168, 54, '功能缺失（需要的功能没有）', 3, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (169, 54, '界面设计不友好（找不到入口 / 排版乱）', 4, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (170, 54, '客服反馈不及时 / 无法解决问题', 5, '2025-10-28 17:52:09');
INSERT INTO `options` VALUES (177, 60, '2', 1, '2026-04-22 22:22:55');
INSERT INTO `options` VALUES (178, 60, '3', 2, '2026-04-22 22:22:55');
INSERT INTO `options` VALUES (179, 60, '4', 3, '2026-04-22 22:22:55');
INSERT INTO `options` VALUES (180, 61, '2345', 1, '2026-04-22 22:22:55');
INSERT INTO `options` VALUES (181, 61, '234', 2, '2026-04-22 22:22:55');
INSERT INTO `options` VALUES (182, 61, '34', 3, '2026-04-22 22:22:55');
INSERT INTO `options` VALUES (183, 61, '5', 4, '2026-04-22 22:22:55');
INSERT INTO `options` VALUES (188, 63, 'QWD ', 1, '2026-04-22 23:09:02');
INSERT INTO `options` VALUES (189, 63, 'F3W5TWR', 2, '2026-04-22 23:09:02');
INSERT INTO `options` VALUES (190, 63, 'QWRFS2R', 3, '2026-04-22 23:09:02');
INSERT INTO `options` VALUES (191, 66, '5ge', 1, '2026-04-23 10:56:49');
INSERT INTO `options` VALUES (192, 66, 'y45yf', 2, '2026-04-23 10:56:49');
INSERT INTO `options` VALUES (193, 66, ' uity', 3, '2026-04-23 10:56:49');
INSERT INTO `options` VALUES (194, 67, 'gdsg', 1, '2026-04-23 10:56:49');
INSERT INTO `options` VALUES (195, 67, 'stwdw', 2, '2026-04-23 10:56:49');
INSERT INTO `options` VALUES (196, 67, 'wrdffg346t', 3, '2026-04-23 10:56:49');
INSERT INTO `options` VALUES (197, 69, 'e\'f\'f\'f\'w\'g\'w\'g', 1, '2026-05-06 17:23:18');
INSERT INTO `options` VALUES (198, 69, '为我国', 2, '2026-05-06 17:23:18');
INSERT INTO `options` VALUES (199, 69, '纷纷', 3, '2026-05-06 17:23:18');
INSERT INTO `options` VALUES (200, 69, 'w\'t\'w\'t', 4, '2026-05-06 17:23:18');
INSERT INTO `options` VALUES (201, 70, '营业员', 1, '2026-05-06 17:23:18');
INSERT INTO `options` VALUES (202, 70, '安抚问题', 2, '2026-05-06 17:23:18');
INSERT INTO `options` VALUES (203, 70, 'FETW', 3, '2026-05-06 17:23:18');
INSERT INTO `options` VALUES (204, 70, 'WTW', 4, '2026-05-06 17:23:18');

-- ----------------------------
-- Table structure for questions
-- ----------------------------
DROP TABLE IF EXISTS `questions`;
CREATE TABLE `questions`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '问题ID，主键',
  `survey_id` int NOT NULL COMMENT '所属问卷ID',
  `question_text` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '问题内容',
  `question_type` enum('single_choice','text','multiple_choice') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT 'single_choice' COMMENT '问题类型：single_choice-单选',
  `is_required` tinyint(1) NULL DEFAULT 1 COMMENT '是否必答，默认为是',
  `order_index` int NOT NULL COMMENT '问题显示顺序',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_survey_id`(`survey_id` ASC) USING BTREE COMMENT '问卷ID索引',
  INDEX `idx_order`(`survey_id` ASC, `order_index` ASC) USING BTREE COMMENT '问卷顺序索引'
) ENGINE = InnoDB AUTO_INCREMENT = 75 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '问题信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of questions
-- ----------------------------
INSERT INTO `questions` VALUES (13, 5, '你的小学叫啥', 'text', 1, 1, '2025-10-02 20:58:52');
INSERT INTO `questions` VALUES (14, 5, '好玩吗', 'single_choice', 1, 2, '2025-10-02 20:58:52');
INSERT INTO `questions` VALUES (15, 5, '年龄', 'text', 1, 3, '2025-10-02 20:58:52');
INSERT INTO `questions` VALUES (16, 5, '地址', 'text', 1, 4, '2025-10-02 20:58:52');
INSERT INTO `questions` VALUES (17, 5, '性别', 'single_choice', 1, 5, '2025-10-02 20:58:52');
INSERT INTO `questions` VALUES (43, 12, '1', 'single_choice', 1, 1, '2025-10-05 23:23:17');
INSERT INTO `questions` VALUES (44, 12, '2', 'single_choice', 1, 2, '2025-10-05 23:23:17');
INSERT INTO `questions` VALUES (51, 14, '你使用本产品的频率是？', 'single_choice', 1, 1, '2025-10-28 17:52:09');
INSERT INTO `questions` VALUES (52, 14, '产品功能评价（针对 “核心目的：找出功能痛点”）', 'single_choice', 1, 2, '2025-10-28 17:52:09');
INSERT INTO `questions` VALUES (53, 14, '你最常使用本产品的哪类功能？', 'multiple_choice', 1, 3, '2025-10-28 17:52:09');
INSERT INTO `questions` VALUES (54, 14, '你在使用产品时遇到的最主要问题是？', 'multiple_choice', 1, 4, '2025-10-28 17:52:09');
INSERT INTO `questions` VALUES (55, 14, '问题与建议（针对 “收集改进方向”）', 'text', 1, 5, '2025-10-28 17:52:09');
INSERT INTO `questions` VALUES (56, 14, '你希望新增什么功能', 'text', 1, 6, '2025-10-28 17:52:09');
INSERT INTO `questions` VALUES (60, 16, '1', 'single_choice', 1, 1, '2026-04-22 22:22:55');
INSERT INTO `questions` VALUES (61, 16, '333', 'multiple_choice', 1, 2, '2026-04-22 22:22:55');
INSERT INTO `questions` VALUES (63, 18, 'QQ', 'single_choice', 1, 1, '2026-04-22 23:09:02');
INSERT INTO `questions` VALUES (64, 18, 'QWRSR', 'text', 1, 2, '2026-04-22 23:09:02');
INSERT INTO `questions` VALUES (65, 18, 'QEWS', 'text', 1, 3, '2026-04-22 23:09:02');
INSERT INTO `questions` VALUES (66, 19, 'tgjrdgg', 'single_choice', 1, 1, '2026-04-23 10:56:49');
INSERT INTO `questions` VALUES (67, 19, 'rfwer', 'multiple_choice', 1, 2, '2026-04-23 10:56:49');
INSERT INTO `questions` VALUES (68, 19, ' ytghg', 'text', 1, 3, '2026-04-23 10:56:49');
INSERT INTO `questions` VALUES (69, 20, '让我给蛙泳', 'single_choice', 1, 1, '2026-05-06 17:23:18');
INSERT INTO `questions` VALUES (70, 20, 'TT3TWT', 'multiple_choice', 1, 2, '2026-05-06 17:23:18');
INSERT INTO `questions` VALUES (71, 20, 'FWTG2', 'text', 1, 3, '2026-05-06 17:23:18');

-- ----------------------------
-- Table structure for surveys
-- ----------------------------
DROP TABLE IF EXISTS `surveys`;
CREATE TABLE `surveys`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '问卷ID，主键',
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '问卷标题',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '问卷描述',
  `status` enum('active','inactive') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT 'active' COMMENT '问卷状态：active-活跃，inactive-停用',
  `created_by` int NOT NULL COMMENT '创建者用户ID',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_created_by`(`created_by` ASC) USING BTREE COMMENT '创建者索引'
) ENGINE = InnoDB AUTO_INCREMENT = 22 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '问卷信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of surveys
-- ----------------------------
INSERT INTO `surveys` VALUES (5, '测试啊', '测试问卷', 'active', 1, '2025-10-02 20:58:52', '2025-10-28 20:04:10');
INSERT INTO `surveys` VALUES (12, '111', '1111', 'active', 1, '2025-10-05 23:23:17', '2025-10-05 23:23:17');
INSERT INTO `surveys` VALUES (14, 'abc', '产品使用调研', 'active', 1, '2025-10-28 17:52:09', '2025-10-28 17:52:09');
INSERT INTO `surveys` VALUES (16, '1234', '1234', 'active', 1, '2026-04-22 22:22:55', '2026-04-22 22:22:55');
INSERT INTO `surveys` VALUES (18, 'erq24REAWER', 'DRWQARAWR', 'active', 1, '2026-04-22 23:09:02', '2026-04-22 23:09:02');
INSERT INTO `surveys` VALUES (19, '66666', '56666', 'inactive', 1, '2026-04-23 10:56:49', '2026-04-23 17:16:44');
INSERT INTO `surveys` VALUES (20, 'TWGERY3', '服务台请问q', 'active', 1, '2026-05-06 17:23:17', '2026-05-06 17:23:53');

-- ----------------------------
-- Table structure for user_survey_responses
-- ----------------------------
DROP TABLE IF EXISTS `user_survey_responses`;
CREATE TABLE `user_survey_responses`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '回答记录ID，主键',
  `user_id` int NOT NULL COMMENT '用户ID',
  `survey_id` int NOT NULL COMMENT '问卷ID',
  `started_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '开始回答时间',
  `completed_at` timestamp NULL DEFAULT NULL COMMENT '完成回答时间',
  `status` enum('in_progress','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT 'in_progress' COMMENT '回答状态：in_progress-进行中，completed-已完成',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `unique_user_survey`(`user_id` ASC, `survey_id` ASC) USING BTREE COMMENT '用户问卷唯一约束',
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE COMMENT '用户ID索引',
  INDEX `idx_survey_id`(`survey_id` ASC) USING BTREE COMMENT '问卷ID索引'
) ENGINE = InnoDB AUTO_INCREMENT = 61 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '用户问卷回答记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of user_survey_responses
-- ----------------------------
INSERT INTO `user_survey_responses` VALUES (9, 4, 5, '2025-10-02 22:21:23', '2025-10-02 22:21:42', 'completed');
INSERT INTO `user_survey_responses` VALUES (10, 2, 5, '2025-10-02 23:53:40', '2025-10-02 23:53:54', 'completed');
INSERT INTO `user_survey_responses` VALUES (26, 12, 12, '2025-10-06 00:21:55', '2025-10-06 00:21:59', 'completed');
INSERT INTO `user_survey_responses` VALUES (29, 6, 12, '2025-10-06 17:15:57', NULL, 'in_progress');
INSERT INTO `user_survey_responses` VALUES (31, 12, 5, '2025-10-18 19:43:40', '2025-10-18 19:43:59', 'completed');
INSERT INTO `user_survey_responses` VALUES (33, 12, 14, '2025-10-28 19:37:18', '2025-10-28 19:37:34', 'completed');
INSERT INTO `user_survey_responses` VALUES (37, 24, 14, '2026-04-03 18:28:29', '2026-04-03 18:28:43', 'completed');
INSERT INTO `user_survey_responses` VALUES (39, 28, 14, '2026-04-22 22:17:15', '2026-04-22 22:17:26', 'completed');
INSERT INTO `user_survey_responses` VALUES (40, 28, 18, '2026-04-22 23:09:30', '2026-04-22 23:09:37', 'completed');
INSERT INTO `user_survey_responses` VALUES (41, 13, 16, '2026-04-22 23:15:33', '2026-04-22 23:15:36', 'completed');
INSERT INTO `user_survey_responses` VALUES (42, 28, 16, '2026-04-22 23:23:05', NULL, 'in_progress');
INSERT INTO `user_survey_responses` VALUES (43, 1, 555, '2026-04-22 23:58:47', NULL, 'in_progress');
INSERT INTO `user_survey_responses` VALUES (46, 30, 18, '2026-04-23 10:54:32', NULL, 'in_progress');
INSERT INTO `user_survey_responses` VALUES (47, 30, 16, '2026-04-23 10:54:47', '2026-04-23 10:54:51', 'completed');
INSERT INTO `user_survey_responses` VALUES (48, 32, 5, '2026-04-23 14:05:47', '2026-04-23 14:06:03', 'completed');
INSERT INTO `user_survey_responses` VALUES (49, 32, 12, '2026-04-23 14:06:23', '2026-04-23 14:06:30', 'completed');
INSERT INTO `user_survey_responses` VALUES (50, 33, 19, '2026-04-23 16:20:30', '2026-04-23 16:20:41', 'completed');
INSERT INTO `user_survey_responses` VALUES (51, 34, 18, '2026-04-23 19:39:45', '2026-04-23 19:39:54', 'completed');
INSERT INTO `user_survey_responses` VALUES (52, 34, 16, '2026-04-23 19:40:13', '2026-04-23 19:40:16', 'completed');
INSERT INTO `user_survey_responses` VALUES (53, 34, 14, '2026-04-23 19:46:02', NULL, 'in_progress');
INSERT INTO `user_survey_responses` VALUES (56, 35, 18, '2026-05-06 17:13:54', '2026-05-06 17:14:03', 'completed');
INSERT INTO `user_survey_responses` VALUES (57, 36, 18, '2026-05-06 17:20:09', '2026-05-06 17:20:16', 'completed');
INSERT INTO `user_survey_responses` VALUES (58, 36, 16, '2026-05-06 17:20:22', '2026-05-06 17:20:27', 'completed');
INSERT INTO `user_survey_responses` VALUES (59, 37, 20, '2026-05-06 17:30:11', '2026-05-06 17:30:19', 'completed');
INSERT INTO `user_survey_responses` VALUES (60, 37, 18, '2026-05-06 17:30:37', '2026-05-06 17:30:41', 'completed');

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '用户ID，主键',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '用户名，唯一',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '用户密码',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '用户邮箱，唯一',
  `is_admin` tinyint(1) NULL DEFAULT 0 COMMENT '是否为管理员，默认为否',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username` ASC) USING BTREE,
  UNIQUE INDEX `email`(`email` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 38 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '用户信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'admin', '123456', 'admin@example.com', 1, '2025-10-01 15:49:15', '2026-04-21 16:27:11');
INSERT INTO `users` VALUES (28, '333', '123456', '12345678910@qq.com', 0, '2026-04-22 22:16:12', '2026-04-22 22:16:12');
INSERT INTO `users` VALUES (29, '444', '123456', '12345678867@example.com', 0, '2026-04-22 23:35:26', '2026-04-22 23:35:26');
INSERT INTO `users` VALUES (30, '555', '123456', '123456834556example.com', 0, '2026-04-22 23:41:00', '2026-04-22 23:41:00');
INSERT INTO `users` VALUES (37, '111', '123456', '15334509324@qq.com', 0, '2026-05-06 17:29:39', '2026-05-06 17:29:39');

SET FOREIGN_KEY_CHECKS = 1;
