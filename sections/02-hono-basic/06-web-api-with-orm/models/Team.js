import { DataTypes } from 'sequelize';
import { sequelize } from '../sequelize.js';
import Company from './Company.js';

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
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Company,
      key: 'id',
    },
  },
}, {
  tableName: 'team',
  timestamps: false,
});

export default Team;
