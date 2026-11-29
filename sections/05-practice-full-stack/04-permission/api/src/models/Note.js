import { DataTypes } from 'sequelize'
import { sequelize } from '../db.js'

const Note = sequelize.define('Note', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  body: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  // 日時は ISO 8601 の文字列（2025-04-01T10:00:00.000Z）で持つ
  createdAt: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'created_at',
  },
  customerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'customer_id',
  },
  // ノートを書いた利用者
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
  },
}, {
  tableName: 'note',
  timestamps: false,
})

export default Note
