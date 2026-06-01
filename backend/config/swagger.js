const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '问卷系统 API',
      version: '1.0.0',
      description: '在线问卷系统的后端API文档',
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: '开发服务器'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: '用户ID'
            },
            username: {
              type: 'string',
              description: '用户名'
            },
            email: {
              type: 'string',
              format: 'email',
              description: '邮箱'
            },
            is_admin: {
              type: 'boolean',
              description: '是否为管理员'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: '创建时间'
            }
          }
        },
        Survey: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: '问卷ID'
            },
            title: {
              type: 'string',
              description: '问卷标题'
            },
            description: {
              type: 'string',
              description: '问卷描述'
            },
            status: {
              type: 'string',
              enum: ['draft', 'active', 'closed'],
              description: '问卷状态'
            },
            created_by: {
              type: 'integer',
              description: '创建者ID'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: '创建时间'
            }
          }
        },
        Question: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: '问题ID'
            },
            question_text: {
              type: 'string',
              description: '问题文本'
            },
            question_type: {
              type: 'string',
              enum: ['single_choice', 'multiple_choice', 'text'],
              description: '问题类型'
            },
            is_required: {
              type: 'boolean',
              description: '是否必答'
            },
            order_index: {
              type: 'integer',
              description: '排序索引'
            }
          }
        },
        Option: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: '选项ID'
            },
            option_text: {
              type: 'string',
              description: '选项文本'
            },
            order_index: {
              type: 'integer',
              description: '排序索引'
            }
          }
        },
        Answer: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: '答案ID'
            },
            user_id: {
              type: 'integer',
              description: '用户ID'
            },
            survey_id: {
              type: 'integer',
              description: '问卷ID'
            },
            question_id: {
              type: 'integer',
              description: '问题ID'
            },
            option_id: {
              type: 'integer',
              description: '选项ID'
            },
            text_answer: {
              type: 'string',
              description: '文本答案'
            },
            answered_at: {
              type: 'string',
              format: 'date-time',
              description: '回答时间'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: '错误信息'
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./routes/*.js', './controllers/*.js'] // 扫描路径
};

const specs = swaggerJSDoc(options);

module.exports = specs;
