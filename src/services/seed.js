const Item = require('../models/Item');
const Setting = require('../models/Setting');
const { ITEMS, REAL_PROJECTS } = require('../seed/defaults');
module.exports = async () => {
  if (!(await Setting.findById('seeded'))) {          // seed once, never again (even if everything is deleted later)
    if (!(await Item.countDocuments())) await Item.insertMany(ITEMS);
    await Setting.create({ _id: 'seeded', data: {} });
  }
  // top-up for databases created before: add the 3 real projects once (skipped if a project with the same link exists)
  if (!(await Setting.findById('seeded_projects_1'))) {
    for (const [i, d] of REAL_PROJECTS.entries()) {
      if (!(await Item.findOne({ kind: 'project', 'data.url': d.url }))) await Item.create({ kind: 'project', data: d, order: i, published: true });
    }
    await Setting.create({ _id: 'seeded_projects_1', data: {} });
  }
  if (!(await Setting.findById('seeded_contacts_1'))) {
    const settings = await Setting.findById('main');
    if (settings) {
      settings.data = {
        ...settings.data,
        phone: '0555 059 303',
        address: 'г. Бишкек, ул. Токтогула, 230',
        hours: 'Пн–Сб: 10:00–20:00, Вс: выходной',
        socials: 'instagram|@ihsan_it_academy|https://www.instagram.com/ihsan_it_academy/\ntelegram|@ihsan_it_academy|'
      };
      await settings.save();
    }
    await Setting.create({ _id: 'seeded_contacts_1', data: {} });
  }
  if (!(await Setting.findById('seeded_contacts_2'))) {
    const settings = await Setting.findById('main');
    if (settings?.data?.socials === 'instagram|@ihsan_it_academy|https://www.instagram.com/ihsan_it_academy/') {
      settings.data = {
        ...settings.data,
        socials: 'instagram|@ihsan_it_academy|https://www.instagram.com/ihsan_it_academy/\ntelegram|@ihsan_it_academy|'
      };
      await settings.save();
    }
    await Setting.create({ _id: 'seeded_contacts_2', data: {} });
  }
};
