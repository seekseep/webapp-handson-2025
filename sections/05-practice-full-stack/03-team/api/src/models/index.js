import Customer from './Customer.js'
import Note from './Note.js'
import Team from './Team.js'

// 1 つの組織に、たくさんの顧客が所属する
Team.hasMany(Customer, { foreignKey: 'teamId', as: 'customers' })
Customer.belongsTo(Team, { foreignKey: 'teamId', as: 'team' })

// 1 人の顧客は、たくさんのノートを持つ
Customer.hasMany(Note, { foreignKey: 'customerId', as: 'notes' })
Note.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' })

export { Customer, Note, Team }
