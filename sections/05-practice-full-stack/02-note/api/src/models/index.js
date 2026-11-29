import Customer from './Customer.js'
import Note from './Note.js'

// 1 人の顧客は、たくさんのノートを持つ
Customer.hasMany(Note, { foreignKey: 'customerId', as: 'notes' })
Note.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' })

export { Customer, Note }
