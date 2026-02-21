const SliderModel = require('../models/SliderModel');

exports.createSlider = async(req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const { title, description, link, order_index, active } = req.body;
        const image = req.file ? req.file.filename : null;

        const id = await SliderModel.create({ title, description, image, link, order_index: order_index || 0, active: active || 1 });

        return res.status(201).json({ success: true, message: 'Slider created', data: { id } });
    } catch (error) {
        console.error('Create slider error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.getSliders = async(req, res) => {
    try {
        const rows = await SliderModel.getAll();
        return res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error('Get sliders error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.getSlider = async(req, res) => {
    try {
        const slider = await SliderModel.getById(req.params.id);
        if (!slider) return res.status(404).json({ success: false, message: 'Not found' });
        return res.status(200).json({ success: true, data: slider });
    } catch (error) {
        console.error('Get slider error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.updateSlider = async(req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const { id } = req.params;
        const { title, description, link, order_index, active } = req.body;

        // Get existing slider to preserve image if not uploading new one
        const existingSlider = await SliderModel.getById(id);
        if (!existingSlider) {
            return res.status(404).json({ success: false, message: 'Slider not found' });
        }

        console.log('🔍 Update Request:', {
            has_file: !!req.file,
            existing_image: existingSlider.image
        });

        // Use new image if uploaded, otherwise keep existing
        let image = existingSlider.image;
        if (req.file) {
            console.log('✅ New image uploaded:', req.file.filename);
            image = req.file.filename;
        } else {
            console.log('⏭️ No new image - keeping existing:', existingSlider.image);
        }

        const ok = await SliderModel.update(id, {
            title: title || existingSlider.title,
            description: description || existingSlider.description,
            image: image,
            link: link || existingSlider.link,
            order_index: order_index !== undefined ? order_index : existingSlider.order_index,
            active: active !== undefined ? active : existingSlider.active
        });

        if (!ok) return res.status(404).json({ success: false, message: 'Not found' });
        return res.status(200).json({ success: true, message: 'Slider updated' });
    } catch (error) {
        console.error('Update slider error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.deleteSlider = async(req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const ok = await SliderModel.delete(req.params.id);
        if (!ok) return res.status(404).json({ success: false, message: 'Not found' });
        return res.status(200).json({ success: true, message: 'Slider deleted' });
    } catch (error) {
        console.error('Delete slider error:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};