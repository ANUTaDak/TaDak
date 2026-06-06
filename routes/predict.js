const router = require('express').Router();
const multer = require('multer');
const auth   = require('../middlewares/auth');
const { predict } = require('../controllers/predictController');

const upload = multer({ storage: multer.memoryStorage() });

router.post('/', auth, upload.single('image'), predict);

module.exports = router;
