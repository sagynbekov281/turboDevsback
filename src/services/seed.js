const Item = require('../models/Item');
const Setting = require('../models/Setting');
const { ITEMS, REAL_PROJECTS, FAQ, SETTINGS } = require('../seed/defaults');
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
  if (!(await Setting.findById('seeded_faq_answers_1'))) {
    const items = await Item.find({ kind: 'faq' });
    for (const item of items) {
      const currentData = item.data && typeof item.data === 'object' ? item.data : {};
      const question = typeof currentData.q === 'string' ? currentData.q : currentData.q?.ru;
      const faq = FAQ.find(([q]) => q === question);
      if (!faq) continue;
      const answer = typeof currentData.a === 'string' ? currentData.a : currentData.a?.ru;
      if (answer?.trim() && answer !== 'Ответ появится после утверждения заказчиком.') continue;
      const data = { ...currentData };
      data.a = currentData.a && typeof currentData.a === 'object'
        ? { ...currentData.a, ru: faq[1] }
        : faq[1];
      item.data = data;
      item.markModified('data');
      item.published = true;
      await item.save();
    }
    await Setting.create({ _id: 'seeded_faq_answers_1', data: {} });
  }
  if (!(await Setting.findById('seeded_privacy_policy_1'))) {
    const settings = await Setting.findById('main');
    const currentText = settings?.data?.privacyText;
    const text = typeof currentText === 'string' ? currentText : currentText?.ru;
    if (settings && (!text || text.startsWith('[Заглушка]'))) {
      const data = { ...settings.data };
      data.privacyText = currentText && typeof currentText === 'object'
        ? { ...currentText, ru: SETTINGS.privacyText }
        : SETTINGS.privacyText;
      settings.data = data;
      settings.markModified('data');
      await settings.save();
    }
    await Setting.create({ _id: 'seeded_privacy_policy_1', data: {} });
  }
};
