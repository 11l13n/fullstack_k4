const express = require('express');
const postgresUsersController = require('../controllers/postgresUsers.controller');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const cacheMiddleware = require('../middleware/cacheMiddleware');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();
const adminOnly = roleMiddleware('admin');

router.post('/', authMiddleware, adminOnly, asyncHandler(postgresUsersController.createUser));
router.get(
  '/',
  authMiddleware,
  adminOnly,
  cacheMiddleware('postgres:users:all', 60),
  asyncHandler(postgresUsersController.getUsers),
);
router.get(
  '/:id',
  authMiddleware,
  adminOnly,
  cacheMiddleware((req) => `postgres:users:id:${req.params.id}`, 60),
  asyncHandler(postgresUsersController.getUserById),
);
router.patch('/:id', authMiddleware, adminOnly, asyncHandler(postgresUsersController.updateUser));
router.delete('/:id', authMiddleware, adminOnly, asyncHandler(postgresUsersController.deleteUser));

module.exports = router;
