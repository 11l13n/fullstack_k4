const express = require('express');
const mongoUsersController = require('../controllers/mongoUsers.controller');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.post('/', asyncHandler(mongoUsersController.createUser));
router.get('/', asyncHandler(mongoUsersController.getUsers));
router.get('/:id', asyncHandler(mongoUsersController.getUserById));
router.patch('/:id', asyncHandler(mongoUsersController.updateUser));
router.delete('/:id', asyncHandler(mongoUsersController.deleteUser));

module.exports = router;
