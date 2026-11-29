import Company from './Company.js';
import Team from './Team.js';

Team.belongsTo(Company, { foreignKey: 'company_id', as: 'company' });
Company.hasMany(Team, { foreignKey: 'company_id', as: 'teams' });

export { Company, Team };
