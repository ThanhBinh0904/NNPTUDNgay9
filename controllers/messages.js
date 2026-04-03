let messageModel = require('../schemas/messages');

module.exports = {
    CreateMessage: function (from, to, messageContent) {
        return new messageModel({
            from: from,
            to: to,
            messageContent: messageContent
        });
    },
    GetMessagesBetweenUsers: async function (user1, user2) {
        return await messageModel.find({
            $or: [
                { from: user1, to: user2 },
                { from: user2, to: user1 }
            ]
        }).sort({ createdAt: 1 }).populate('from', 'username fullName').populate('to', 'username fullName');
    },
    GetLastMessagesForUser: async function (userId) {
        // Lấy message cuối cùng với mỗi user
        const messages = await messageModel.find({
            $or: [
                { from: userId },
                { to: userId }
            ]
        }).sort({ createdAt: -1 }).populate('from', 'username fullName').populate('to', 'username fullName');

        // Group by nghoại user (người khác)
        const grouped = {};
        for (let msg of messages) {
            const otherUser = msg.from._id.toString() === userId.toString() ? msg.to : msg.from;
            const otherUserId = otherUser._id.toString();
            if (!grouped[otherUserId]) {
                grouped[otherUserId] = msg;
            }
        }
        return Object.values(grouped);
    }
};