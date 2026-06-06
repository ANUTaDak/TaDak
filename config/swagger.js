const swaggerJsdoc  = require('swagger-jsdoc');
const swaggerUi     = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Tire Check API',
      version: '1.0.0',
      description: '타이어 이미지 분석 REST API — ONNX 모델 기반',
    },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        RegisterBody: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: { type: 'string', example: 'user1' },
            password: { type: 'string', example: 'password123' },
          },
        },
        LoginBody: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: { type: 'string', example: 'user1' },
            password: { type: 'string', example: 'password123' },
          },
        },
        PredictResponse: {
          type: 'object',
          properties: {
            success:  { type: 'boolean', example: true },
            score:    { type: 'number',  example: 0.823 },
            status:   { type: 'string',  enum: ['normal', 'warning', 'bad'], example: 'normal' },
            label:    { type: 'string',  example: '정상 타이어' },
            safe:     { type: 'boolean', example: true },
            message:  { type: 'string',  example: '타이어 안전 스코어: 0.823 → 정상 타이어' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string',  example: '오류 메시지' },
          },
        },
      },
    },
    paths: {
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: '회원가입',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterBody' } } },
          },
          responses: {
            201: { description: '회원가입 성공' },
            400: { description: '입력값 누락' },
            409: { description: '이미 존재하는 아이디' },
          },
        },
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: '로그인 (JWT 발급)',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginBody' } } },
          },
          responses: {
            200: {
              description: '로그인 성공',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success:  { type: 'boolean', example: true },
                      token:    { type: 'string',  example: 'eyJhbGci...' },
                      username: { type: 'string',  example: 'user1' },
                    },
                  },
                },
              },
            },
            401: { description: '아이디 또는 비밀번호 불일치' },
          },
        },
      },
      '/predict': {
        post: {
          tags: ['Predict'],
          summary: '타이어 이미지 분석',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  required: ['image'],
                  properties: {
                    image: { type: 'string', format: 'binary', description: '타이어 이미지 파일' },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: '분석 성공',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/PredictResponse' } } },
            },
            400: { description: '이미지 파일 없음' },
            401: { description: '인증 토큰 없음 또는 만료' },
            500: { description: '추론 오류' },
          },
        },
      },
      '/health': {
        get: {
          tags: ['System'],
          summary: '서버 상태 확인',
          responses: {
            200: {
              description: '정상',
              content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string', example: 'ok' } } } } },
            },
          },
        },
      },
    },
  },
  apis: [],
};

const spec = swaggerJsdoc(options);

module.exports = { swaggerUi, spec };
