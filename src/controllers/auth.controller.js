const authService = require('../services/auth.service');

const register = async (req, res) => {
  const result = await authService.register(req.body);
  return res.status(201).json({
    data: result,
  });
};

const login = async (req, res) => {
  const result = await authService.login(req.body);
  return res.status(200).json({
    data: result,
  });
};

const refresh = async (req, res) => {
  const result = await authService.refresh(req.body.refreshToken);
  return res.status(200).json({
    data: result,
  });
};

const me = async (req, res) => {
  return res.status(200).json({
    data: req.user,
  });
};

module.exports = {
  register,
  login,
  refresh,
  me,
};
