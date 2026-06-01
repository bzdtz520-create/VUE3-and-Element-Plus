const jwt = require('jsonwebtoken');
const User = require('../models/User');
const db = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// 用户注册
exports.register = async (req, res) => {
  try {
    const { username, password, email } = req.body;

    // 检查用户是否已存在（通过用户名）
    const existingUserByUsername = await User.findByUsername(username);
    if (existingUserByUsername) {
      return res.status(400).json({ message: '用户名已存在' });
    }

    // 检查用户是否已存在（通过邮箱）
    const existingUserByEmail = await User.findByEmail(email);
    if (existingUserByEmail) {
      return res.status(400).json({ message: '邮箱已被注册' });
    }

    // 创建新用户（密码不加密）
    const result = await User.create({
      username,
      password,
      email
    });

    res.status(201).json({
      message: '注册成功',
      userId: result.insertId
    });
  } catch (error) {
    console.error('注册错误:', error);
    // 处理数据库唯一约束错误
    if (error.code === 'ER_DUP_ENTRY') {
      if (error.sqlMessage.includes('username')) {
        return res.status(400).json({ message: '用户名已存在' });
      } else if (error.sqlMessage.includes('email')) {
        return res.status(400).json({ message: '邮箱已被注册' });
      }
    }
    res.status(500).json({ message: '服务器错误' });
  }
};

// 用户登录
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 查找用户
    const user = await User.findByUsername(username);
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    // 验证密码（不加密比较）
    if (user.password !== password) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    // 生成JWT token
    const token = jwt.sign(
      { 
        userId: user.id,
        username: user.username,
        isAdmin: user.is_admin
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        isAdmin: user.is_admin
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取用户信息
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      isAdmin: user.is_admin,
      createdAt: user.created_at
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 更新用户信息
exports.updateProfile = async (req, res) => {
  try {
    const { email } = req.body;
    const userId = req.user.userId;

    // 检查邮箱是否已被其他用户使用
    const existingUserByEmail = await User.findByEmail(email);
    if (existingUserByEmail && existingUserByEmail.id !== userId) {
      return res.status(400).json({ message: '邮箱已被注册' });
    }

    // 更新用户信息
    await User.update(userId, {
      email: email
    });

    // 获取更新后的用户信息
    const updatedUser = await User.findById(userId);

    res.json({
      id: updatedUser.id,
      username: updatedUser.username,
      email: updatedUser.email,
      isAdmin: updatedUser.is_admin,
      createdAt: updatedUser.created_at
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    // 处理数据库唯一约束错误
    if (error.code === 'ER_DUP_ENTRY' && error.sqlMessage.includes('email')) {
      return res.status(400).json({ message: '邮箱已被注册' });
    }
    res.status(500).json({ message: '服务器错误' });
  }
};

// 修改密码
exports.updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.userId;

    // 查找用户
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 验证原密码
    if (user.password !== oldPassword) {
      return res.status(401).json({ message: '原密码错误' });
    }

    // 更新密码（不加密）
    await db.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [newPassword, userId]
    );

    res.json({ message: '密码修改成功' });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
}; 