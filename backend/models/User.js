const db = require('../config/database');

class User {
  // 创建用户
  static async create(userData) {
    const { username, password, email } = userData;
    const [result] = await db.execute(
      'INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
      [username, password, email]
    );
    return result;
  }

  // 通过用户名查找用户
  static async findByUsername(username) {
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    return rows[0];
  }

  // 通过邮箱查找用户
  static async findByEmail(email) {
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  // 通过用户ID查找用户
  static async findById(id) {
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  // 获取所有用户
  static async getAll() {
    const [rows] = await db.execute(
      'SELECT id, username, email, is_admin, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  }

  // 更新用户信息
  static async update(id, userData) {
    const { username, email, is_admin } = userData;
    // 构建更新语句，只更新提供的字段
    let updateFields = [];
    let updateValues = [];
    
    if (username !== undefined) {
      updateFields.push('username = ?');
      updateValues.push(username);
    }
    if (email !== undefined) {
      updateFields.push('email = ?');
      updateValues.push(email);
    }
    if (is_admin !== undefined) {
      updateFields.push('is_admin = ?');
      updateValues.push(is_admin);
    }
    
    if (updateFields.length === 0) {
      return { affectedRows: 0 };
    }
    
    const query = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
    updateValues.push(id);
    
    const [result] = await db.execute(query, updateValues);
    return result;
  }

  // 删除用户
  static async delete(id) {
    const [result] = await db.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
    return result;
  }
}

module.exports = User; 