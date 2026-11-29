import { DataTypes } from 'sequelize'
import { sequelize } from '../db.js'

const Team = sequelize.define('Team', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'team',
  timestamps: false,
})

export default Team
