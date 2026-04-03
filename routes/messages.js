let express = require('express');
let router = express.Router();
let messageController = require('../controllers/messages');
let authHandler = require('../utils/authHandler');
let uploadHandler = require('../utils/upload');

router.use(authHandler.checkLogin);

router.get('/:userID', async (req, res) => {
    try {
        let currentUser = req.user._id;
        let userID = req.params.userID;
        let messages = await messageController.GetMessagesBetweenUsers(currentUser, userID);
        res.json({
            success: true,
            data: messages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// POST text message (không có file)
router.post('/:userID', uploadHandler.uploadImage.none(), async (req, res) => {
    try {
        let currentUser = req.user._id;
        let userID = req.params.userID;
        let messageContent = {};

        // Kiểm tra text (cả lowercase và uppercase)
        let textContent = req.body.text || req.body.Text;
        
        if (!textContent) {
            return res.status(400).json({
                success: false,
                message: 'Phải cung cấp text'
            });
        }

        messageContent.type = 'text';
        messageContent.text = textContent;

        let message = messageController.CreateMessage(currentUser, userID, messageContent);
        await message.save();

        res.json({
            success: true,
            data: message
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// POST file message (upload file)
router.post('/:userID/file', uploadHandler.uploadImage.single('file'), async (req, res) => {
    try {
        let currentUser = req.user._id;
        let userID = req.params.userID;
        let messageContent = {};

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Phải upload file'
            });
        }

        messageContent.type = 'file';
        messageContent.text = req.file.path;

        let message = messageController.CreateMessage(currentUser, userID, messageContent);
        await message.save();

        res.json({
            success: true,
            data: message
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

router.get('/', async (req, res) => {
    try {
        let currentUser = req.user._id;
        let messages = await messageController.GetLastMessagesForUser(currentUser);
        res.json({
            success: true,
            data: messages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;