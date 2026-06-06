const express = require('express');
const cors    = require('cors');
const { swaggerUi, spec } = require('./config/swagger');

const authRouter    = require('./routes/auth');
const predictRouter = require('./routes/predict');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));

app.use('/auth',    authRouter);
app.use('/predict', predictRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

module.exports = app;
