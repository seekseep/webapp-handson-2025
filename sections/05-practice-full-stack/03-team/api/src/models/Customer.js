import { DataTypes } from 'sequelize'
import { sequelize } from '../db.js'

const Customer = sequelize.define('Customer', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '',
  },
  tel: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '',
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '',
  },
  // どの組織にも所属しないときは null
  teamId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'team_id',
  },
}, {
  tableName: 'customer',
  timestamps: false,
})

export default Customer
