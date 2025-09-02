const express = require('express');
const admin = require('firebase-admin');
const router = express.Router();
const { authMiddleware, checkRole } = require('../middleware/authMiddleware');


router.post('/set-role', authMiddleware, checkRole(['admin']), async (req, res) => {
    const { uid, role } = req.body; // e.g., { "uid": "some-firebase-uid", "role": "admin" }

    if (!uid || !role) {
        return res.status(400).send({ message: 'UID and role are required.' });
    }
    
    try {
        
        await admin.auth().setCustomUserClaims(uid, { role });
        res.send({ message: `Successfully set role '${role}' for user ${uid}.` });
    } catch (error) {
        res.status(500).send({ message: 'Error setting role', error });
    }
});

module.exports = router;