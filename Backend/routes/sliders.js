const express = require('express');
const router = express.Router();
const SliderController = require('../controllers/SliderController');
const { verifyToken } = require('../middleware/auth');
const { uploadSlider } = require('../config/multer');

// Public: list sliders
router.get('/', SliderController.getSliders);
router.get('/:id', SliderController.getSlider);

// Admin: create/update/delete (requires auth)
router.post('/', verifyToken, uploadSlider.single('image'), SliderController.createSlider);
router.put('/:id', verifyToken, uploadSlider.single('image'), SliderController.updateSlider);
router.delete('/:id', verifyToken, SliderController.deleteSlider);

module.exports = router;