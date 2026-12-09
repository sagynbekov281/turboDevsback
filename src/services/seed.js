const Item = require('../models/Item');
const Setting = require('../models/Setting');
const { ITEMS } = require('../seed/defaults');
module.exports = async () => {
  if (await Setting.findById('seeded')) return;       // seed once, never again (even if everything is deleted later)
  if (!(await Item.countDocuments())) await Item.insertMany(ITEMS);
  await Setting.create({ _id: 'seeded', data: {} });
};
