const Item = require('../models/Item');
const Setting = require('../models/Setting');
const {
  ITEMS, REAL_PROJECTS, FAQ, SETTINGS, SERVICE_ADDITIONS, SERVICE_FAQ_ADDITIONS,
  RETIRED_SERVICE_FAQ_QUESTIONS, WEBSITE_SERVICE, SERVER_SERVICE, WHY_ADDITIONS
} = require('../seed/defaults');
const localized = value => typeof value === 'string' ? value : value?.ru;
const renameBrand = value => {
  if (typeof value === 'string') return value.replace(/(?<![\w@])TURBO\s*DEVS(?![\w.-])/gi, 'ИП Аманбаев');
  if (Array.isArray(value)) return value.map(renameBrand);
  if (value && typeof value === 'object' && value.constructor === Object) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, renameBrand(entry)]));
  }
  return value;
};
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
  if (!(await Setting.findById('seeded_services_1'))) {
    for (const [i, [title, text, icon, image, features]] of SERVICE_ADDITIONS.entries()) {
      if (!(await Item.findOne({ kind: 'service', 'data.title': title }))) {
        await Item.create({ kind: 'service', data: { title, text, icon, image, features }, order: i + 6, published: true });
      }
    }
    await Setting.create({ _id: 'seeded_services_1', data: {} });
  }
  if (!(await Setting.findById('seeded_services_merge_1'))) {
    const services = await Item.find({ kind: 'service' });
    const oldWebsiteTitles = ['Landing Page / Сайт-Визитка', 'Корпоративный Вебсайт'];
    const websiteItems = services.filter(item => {
      const title = localized(item.data?.title);
      return oldWebsiteTitles.includes(title) || title === WEBSITE_SERVICE.title;
    });
    const merged = websiteItems.find(item => {
      return localized(item.data?.title) === WEBSITE_SERVICE.title;
    }) || websiteItems[0];
    if (merged) {
      const orderValues = websiteItems.map(item => item.order).filter(Number.isFinite);
      merged.data = { ...merged.data, ...WEBSITE_SERVICE };
      merged.order = orderValues.length ? Math.min(...orderValues) : 0;
      merged.published = websiteItems.some(item => item.published);
      merged.markModified('data');
      await merged.save();
      for (const item of websiteItems) {
        if (String(item._id) !== String(merged._id)) {
          item.published = false;
          await item.save();
        }
      }
    }
    const projects = await Item.find({ kind: 'project' });
    for (const project of projects) {
      const data = project.data && typeof project.data === 'object' ? { ...project.data } : {};
      let updated = false;
      if (typeof data.service === 'string' && oldWebsiteTitles.includes(data.service)) {
        data.service = WEBSITE_SERVICE.title;
        updated = true;
      } else if (data.service && typeof data.service === 'object') {
        const service = { ...data.service };
        Object.keys(service).forEach(language => {
          if (oldWebsiteTitles.includes(service[language])) {
            service[language] = WEBSITE_SERVICE.title;
            updated = true;
          }
        });
        if (updated) data.service = service;
      }
      if (updated) {
        project.data = data;
        project.markModified('data');
        await project.save();
      }
    }
    for (const [i, [title]] of SERVICE_ADDITIONS.entries()) {
      const service = services.find(item => localized(item.data?.title) === title);
      if (service && service.order !== i + 5) {
        service.order = i + 5;
        await service.save();
      }
    }
    await Setting.create({ _id: 'seeded_services_merge_1', data: {} });
  }
  if (!(await Setting.findById('seeded_services_server_reorder_1'))) {
    const services = await Item.find({ kind: 'service' });
    let server = services.find(item => localized(item.data?.title) === SERVER_SERVICE.title);
    if (!server) {
      server = await Item.create({ kind: 'service', data: SERVER_SERVICE, order: 3, published: true });
      services.push(server);
    }
    const orderedServices = ITEMS.filter(item => item.kind === 'service').sort((a, b) => a.order - b.order);
    for (const defaultService of orderedServices) {
      const item = services.find(service => localized(service.data?.title) === localized(defaultService.data?.title));
      const publishServer = defaultService.data.title === SERVER_SERVICE.title && item && !item.published;
      if (item && (item.order !== defaultService.order || publishServer)) {
        item.order = defaultService.order;
        if (publishServer) item.published = true;
        await item.save();
      }
    }
    await Setting.create({ _id: 'seeded_services_server_reorder_1', data: {} });
  }
  if (!(await Setting.findById('seeded_services_database_server_1'))) {
    const services = await Item.find({ kind: 'service' });
    const server = services.find(item => localized(item.data?.title) === SERVER_SERVICE.title)
      || services.find(item => localized(item.data?.title) === 'Серверы и хостинг');
    let activeServer = server;
    if (!activeServer) {
      activeServer = await Item.create({ kind: 'service', data: SERVER_SERVICE, order: 3, published: true });
      services.push(activeServer);
    } else {
      const currentData = activeServer.data && typeof activeServer.data === 'object' ? activeServer.data : {};
      activeServer.data = { ...currentData, ...SERVER_SERVICE };
      activeServer.order = 3;
      activeServer.published = true;
      activeServer.markModified('data');
      await activeServer.save();
    }
    for (const item of services) {
      if (item !== activeServer && localized(item.data?.title) === 'Серверы и хостинг' && item.published) {
        item.published = false;
        await item.save();
      }
    }
    const orderedServices = ITEMS.filter(item => item.kind === 'service').sort((a, b) => a.order - b.order);
    for (const defaultService of orderedServices) {
      const item = services.find(service => localized(service.data?.title) === localized(defaultService.data?.title));
      if (item && item.order !== defaultService.order) {
        item.order = defaultService.order;
        await item.save();
      }
    }
    await Setting.create({ _id: 'seeded_services_database_server_1', data: {} });
  }
  if (!(await Setting.findById('seeded_services_database_server_2'))) {
    const services = await Item.find({ kind: 'service' });
    const server = services.find(item => localized(item.data?.title) === SERVER_SERVICE.title);
    if (server) {
      const currentData = server.data && typeof server.data === 'object' ? server.data : {};
      server.data = { ...currentData, ...SERVER_SERVICE };
      server.order = 3;
      server.published = true;
      server.markModified('data');
      await server.save();
    }
    for (const item of services) {
      const title = localized(item.data?.title);
      if (item !== server && ['Серверы и хостинг', SERVER_SERVICE.title].includes(title) && item.published) {
        item.published = false;
        await item.save();
      }
    }
    await Setting.create({ _id: 'seeded_services_database_server_2', data: {} });
  }
  if (!(await Setting.findById('seeded_why_technical_1'))) {
    const items = await Item.find({ kind: 'why' });
    let order = items.reduce((highest, item) => Math.max(highest, Number.isFinite(item.order) ? item.order : -1), -1) + 1;
    for (const [title, text, icon] of WHY_ADDITIONS) {
      const exists = items.some(item => localized(item.data?.title) === title);
      if (!exists) {
        const item = await Item.create({ kind: 'why', data: { title, text, icon }, order, published: true });
        items.push(item);
        order += 1;
      }
    }
    await Setting.create({ _id: 'seeded_why_technical_1', data: {} });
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
  if (!(await Setting.findById('seeded_contacts_3'))) {
    const settings = await Setting.findById('main');
    if (settings) {
      settings.data = {
        ...settings.data,
        phone: '0706040305',
        socials: 'instagram|@omurbek_amanbaev|https://www.instagram.com/omurbek_amanbaev/\ntelegram|@omurbek_amanbaev|https://t.me/omurbek_amanbaev'
      };
      await settings.save();
    }
    await Setting.create({ _id: 'seeded_contacts_3', data: {} });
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
  if (!(await Setting.findById('seeded_faq_services_1'))) {
    const items = await Item.find({ kind: 'faq' });
    let order = items.reduce((highest, item) => Math.max(highest, Number.isFinite(item.order) ? item.order : -1), -1) + 1;
    for (const [q, a] of SERVICE_FAQ_ADDITIONS) {
      const exists = items.some(item => localized(item.data?.q) === q);
      if (!exists) {
        const item = await Item.create({ kind: 'faq', data: { q, a }, order, published: true });
        items.push(item);
        order += 1;
      }
    }
    await Setting.create({ _id: 'seeded_faq_services_1', data: {} });
  }
  if (!(await Setting.findById('seeded_faq_trim_1'))) {
    const items = await Item.find({ kind: 'faq' });
    for (const item of items) {
      if (RETIRED_SERVICE_FAQ_QUESTIONS.includes(localized(item.data?.q)) && item.published) {
        item.published = false;
        await item.save();
      }
    }
    const [q, a] = SERVICE_FAQ_ADDITIONS[0];
    let technicalFaq = items.find(item => localized(item.data?.q) === q);
    if (!technicalFaq) {
      const order = items.reduce((highest, item) => Math.max(highest, Number.isFinite(item.order) ? item.order : -1), -1) + 1;
      technicalFaq = await Item.create({ kind: 'faq', data: { q, a }, order, published: true });
    } else if (!technicalFaq.published) {
      technicalFaq.published = true;
      await technicalFaq.save();
    }
    await Setting.create({ _id: 'seeded_faq_trim_1', data: {} });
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
  if (!(await Setting.findById('seeded_brand_ip_amanbaev_1'))) {
    const settings = await Setting.findById('main');
    if (settings) {
      const data = renameBrand(settings.data);
      if (JSON.stringify(data) !== JSON.stringify(settings.data)) {
        settings.data = data;
        settings.markModified('data');
        await settings.save();
      }
    }
    const items = await Item.find({});
    for (const item of items) {
      const data = renameBrand(item.data);
      if (JSON.stringify(data) !== JSON.stringify(item.data)) {
        item.data = data;
        item.markModified('data');
        await item.save();
      }
    }
    await Setting.create({ _id: 'seeded_brand_ip_amanbaev_1', data: {} });
  }
  if (!(await Setting.findById('seeded_plans_1'))) {
    const plans = ITEMS.filter(item => item.kind === 'plan');
    const existingPlans = await Item.find({ kind: 'plan' }).sort({ order: 1, _id: 1 });
    for (const [i, plan] of plans.entries()) {
      const item = existingPlans[i];
      if (item) {
        item.data = plan.data;
        item.order = i;
        item.published = true;
        item.markModified('data');
        await item.save();
      } else {
        await Item.create({ kind: plan.kind, data: plan.data, order: i, published: true });
      }
    }
    await Setting.create({ _id: 'seeded_plans_1', data: {} });
  }
};
