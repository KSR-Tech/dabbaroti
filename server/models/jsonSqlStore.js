const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dataFilePath = path.join(__dirname, '../data/dabbaroti_data.json');

// Default initial data for automatic seeding
const defaultSeedData = {
  users: [
    {
      id: 1,
      name: 'Dabba Roti Admin',
      email: 'admin@dabbaroti.com',
      password: bcrypt.hashSync('Admin@123', 10),
      phone: '+91 7055711006',
      role: 'admin',
      addresses: [
        {
          _id: 'addr_1',
          street: 'Plot 104, Phase-8, Industrial Area',
          area: 'Sector 73',
          city: 'Mohali',
          pincode: '160071',
          landmark: 'Near Bestech Square Mall',
          isDefault: true
        }
      ],
      createdAt: new Date('2026-01-01').toISOString(),
      updatedAt: new Date('2026-01-01').toISOString()
    },
    {
      id: 2,
      name: 'Aarav Sharma',
      email: 'customer@dabbaroti.com',
      password: bcrypt.hashSync('User@123', 10),
      phone: '+91 91234 56789',
      role: 'customer',
      addresses: [
        {
          _id: 'addr_2',
          street: 'Flat 402, Shanti Heights, Sector 70',
          area: 'Phase 7',
          city: 'Mohali',
          pincode: '160062',
          landmark: 'Opposite Community Park',
          isDefault: true
        }
      ],
      createdAt: new Date('2026-02-15').toISOString(),
      updatedAt: new Date('2026-02-15').toISOString()
    }
  ],
  plans: [
    {
      id: 1,
      title: 'Weekly 2-Meal Plan (Lunch & Dinner)',
      type: 'weekly',
      mealsPerDay: 2,
      price: 1199,
      durationDays: 7,
      description: 'Ideal for busy working professionals and students needing wholesome lunch and dinner every day of the week.',
      features: [
        '7 Days coverage (Monday through Sunday)',
        'Choice of Lunch (12:30 PM) & Dinner (7:30 PM)',
        '4 Fresh Ghee Phulkas + Dal + Sabzi + Rice + Salad',
        'Hot stainless steel insulated tiffin or sealed bio-box',
        '1 Day pause flexibility with 2-hour notice'
      ],
      includedMeals: ['lunch', 'dinner'],
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
      isPopular: false,
      badge: 'Bestseller Weekly',
      isActive: true,
      createdAt: new Date('2026-01-01').toISOString(),
      updatedAt: new Date('2026-01-01').toISOString()
    },
    {
      id: 2,
      title: 'Weekly 3-Meal All-Day Plan',
      type: 'weekly',
      mealsPerDay: 3,
      price: 1599,
      durationDays: 7,
      description: 'Complete daily nutritional support including warm breakfast, hearty lunch, and nutritious homestyle dinner.',
      features: [
        '7 Days all-inclusive breakfast, lunch & dinner',
        'Breakfast: Poha, Upma, Parathas or Idli Sambar',
        '4 Rotis, Seasonal Veg, Dal Tadka, Jeera Rice & Sweet',
        'Free weekend dessert add-on',
        'Doorstep delivery at your preferred schedule'
      ],
      includedMeals: ['breakfast', 'lunch', 'dinner'],
      image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
      isPopular: true,
      badge: 'Full Day Care',
      isActive: true,
      createdAt: new Date('2026-01-01').toISOString(),
      updatedAt: new Date('2026-01-01').toISOString()
    },
    {
      id: 3,
      title: 'Monthly 2-Meal Plan (Lunch & Dinner)',
      type: 'monthly',
      mealsPerDay: 2,
      price: 4499,
      durationDays: 30,
      description: 'Our flagship monthly subscription. Enjoy pure, homestyle, hygienic lunch and dinner delivered twice daily without cooking worries.',
      features: [
        '30 Days of hassle-free hot home-cooked meals',
        'Two hearty meals: Lunch (12:00-1:30 PM) & Dinner (7:30-9:00 PM)',
        'Daily rotational menu (Over 30 distinct homestyle recipes)',
        '₹4,499 all-inclusive subscription with free delivery',
        'Pause and resume anytime up to 4 days per month',
        'Special Sunday feast and dessert included'
      ],
      includedMeals: ['lunch', 'dinner'],
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
      isPopular: true,
      badge: 'Most Popular (₹4,499)',
      isActive: true,
      createdAt: new Date('2026-01-01').toISOString(),
      updatedAt: new Date('2026-01-01').toISOString()
    },
    {
      id: 4,
      title: 'Monthly 3-Meal Complete Nutrition Plan',
      type: 'monthly',
      mealsPerDay: 3,
      price: 5999,
      durationDays: 30,
      description: 'Total daily food independence! Fresh morning breakfast, delicious lunch, and wholesome dinner 30 days a month.',
      features: [
        '30 Full days: Breakfast + Lunch + Dinner',
        'Wholesome breakfast (Poha, Methi Thepla, Aloo Paratha, etc.)',
        'Full thali lunch & light nourishing dinner',
        'Special price: ₹5,999 per month (Only ₹67 per meal!)',
        'Complimentary weekly sweets & buttermilk',
        'Easy pause and restart via customer dashboard'
      ],
      includedMeals: ['breakfast', 'lunch', 'dinner'],
      image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=800&q=80',
      isPopular: false,
      badge: 'Best Value (₹5,999)',
      isActive: true,
      createdAt: new Date('2026-01-01').toISOString(),
      updatedAt: new Date('2026-01-01').toISOString()
    }
  ],
  menuItems: [
    {
      id: 1,
      name: 'Indori Poha with Sev & Jalebi',
      category: 'breakfast',
      description: 'Steamed flattened rice cooked with fennel, mustard seeds, turmeric, topped with ratlami sev, pomegranate and fresh coriander.',
      price: 60,
      isVeg: true,
      dietaryTags: ['Classic', 'Low Calorie'],
      calories: 280,
      portion: 'Plate with 2 Jalebis',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Monday', 'Wednesday', 'Friday', 'Daily'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 2,
      name: 'Homestyle Stuffed Aloo & Paneer Paratha',
      category: 'breakfast',
      description: 'Two golden whole wheat griddled parathas served with churned white butter, homemade curd, and tangy mango pickle.',
      price: 85,
      isVeg: true,
      dietaryTags: ['High Energy', 'North Indian'],
      calories: 420,
      portion: '2 Parathas + Curd + Butter',
      image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Tuesday', 'Thursday', 'Saturday'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 3,
      name: 'Royal Shahi Paneer & Dal Tadka Thali',
      category: 'lunch',
      description: 'Soft cottage cheese cubes in rich tomato-cashew gravy, yellow dal tadka, 4 phulkas, steamed basmati rice, salad and pickle.',
      price: 150,
      isVeg: true,
      dietaryTags: ['Protein Rich', 'Chef Special'],
      calories: 580,
      portion: 'Standard 4-Compartment Dabba',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Daily'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 4,
      name: 'Desi Aloo Gobi & Dal Fry Meal',
      category: 'lunch',
      description: 'Fresh cauliflower and potatoes cooked with cumin and ginger, slow-simmered dal fry, 4 phulkas with desi ghee, jeera rice.',
      price: 130,
      isVeg: true,
      dietaryTags: ['Homestyle', 'Light & Healthy'],
      calories: 490,
      portion: 'Standard 4-Compartment Dabba',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Monday', 'Wednesday', 'Friday'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 5,
      name: 'Palak Corn & Panchmel Dal Dabba',
      category: 'dinner',
      description: 'Creamy spinach gravy with sweet golden corn kernels, nutritious 5-lentil dal, 4 soft tawa rotis, fragrant vegetable pulao.',
      price: 140,
      isVeg: true,
      dietaryTags: ['Iron Rich', 'Nutritious'],
      calories: 460,
      portion: 'Standard 4-Compartment Dabba',
      image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Daily'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 6,
      name: 'Paneer Bhurji & Rajma Masala Night Box',
      category: 'dinner',
      description: 'Scrambled paneer tossed with peppers and onions, slow-cooked Kashmiri rajma gravy, 4 rotis, steamed rice and cooling raita.',
      price: 160,
      isVeg: true,
      dietaryTags: ['High Protein', 'Sunday Special'],
      calories: 540,
      portion: 'Standard 4-Compartment Dabba',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Tuesday', 'Thursday', 'Sunday'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 7,
      name: 'Extra Ghee Phulkas (Set of 3)',
      category: 'addon',
      description: 'Freshly griddled 100% whole wheat rotis brushed with pure desi cow ghee.',
      price: 30,
      isVeg: true,
      dietaryTags: ['Pure Wheat', 'Desi Ghee'],
      calories: 180,
      portion: '3 Pieces',
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Daily'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 8,
      name: 'Masala Chaas (Spiced Buttermilk)',
      category: 'addon',
      description: 'Refreshing churned yogurt cooler with roasted cumin, mint, green chilli, and rock salt.',
      price: 25,
      isVeg: true,
      dietaryTags: ['Digestive', 'Probiotic'],
      calories: 60,
      portion: '250 ml Bottle',
      image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Daily'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 9,
      name: 'Hot Gulab Jamun (2 pcs)',
      category: 'addon',
      description: 'Melt-in-mouth milk solid dumplings dipped in aromatic rose cardamom sugar syrup.',
      price: 40,
      isVeg: true,
      dietaryTags: ['Sweet Treat'],
      calories: 220,
      portion: '2 Pieces in Bowl',
      image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: ['Daily'],
      isAvailable: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  coupons: [
    {
      id: 1,
      code: 'DABBA10',
      discountPercent: 10,
      maxDiscount: 500,
      minOrderAmount: 1000,
      validUntil: '2027-12-31T23:59:59.000Z',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 2,
      code: 'TASTE20',
      discountPercent: 20,
      maxDiscount: 700,
      minOrderAmount: 2500,
      validUntil: '2027-12-31T23:59:59.000Z',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 3,
      code: 'FIRSTMEAL',
      discountPercent: 15,
      maxDiscount: 350,
      minOrderAmount: 500,
      validUntil: '2027-12-31T23:59:59.000Z',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  reviews: [
    {
      id: 1,
      name: 'Priya Joshi',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      rating: 5,
      comment: 'Dabba Roti saved my work-life balance! The rotis are as soft and warm as mom makes them, and the dal tadka has zero excess oil. Subscribed to the monthly 2-meal plan.',
      planName: 'Monthly 2-Meal Plan',
      isApproved: true,
      createdAt: new Date('2026-11-10').toISOString(),
      updatedAt: new Date('2026-11-10').toISOString()
    },
    {
      id: 2,
      name: 'Vikram Malhotra',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      rating: 5,
      comment: 'The monthly ₹4,499 plan is incredible value. Delivered punctually at 12:45 PM every day to my office. Packaging is clean, food is piping hot!',
      planName: 'Monthly 2-Meal Plan (₹4,499)',
      isApproved: true,
      createdAt: new Date('2026-11-12').toISOString(),
      updatedAt: new Date('2026-11-12').toISOString()
    },
    {
      id: 3,
      name: 'Sneha Patel',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      rating: 5,
      comment: 'I customized my subscription for 5 days a week without onions and garlic (Jain meal). The team approved it quickly and the taste has been outstanding!',
      planName: 'Custom 5-Day Jain Plan',
      isApproved: true,
      createdAt: new Date('2026-11-14').toISOString(),
      updatedAt: new Date('2026-11-14').toISOString()
    }
  ],
  customRequests: [],
  orders: [],
  subscriptions: [],
  payments: [],
  deliveries: [],
  notifications: []
};

// Thread-safe in-memory cache synchronized with disk
let dbData = null;

function loadDatabase() {
  if (dbData) return dbData;

  const dbDir = path.dirname(dataFilePath);
  if (!fs.existsSync(dbDir)) {
    try { fs.mkdirSync(dbDir, { recursive: true }); } catch (e) {}
  }

  if (fs.existsSync(dataFilePath)) {
    try {
      const raw = fs.readFileSync(dataFilePath, 'utf8');
      dbData = JSON.parse(raw);
    } catch (e) {
      console.warn('⚠️ Could not parse existing data file, recreating:', e.message);
      dbData = JSON.parse(JSON.stringify(defaultSeedData));
      saveDatabase();
    }
  } else {
    dbData = JSON.parse(JSON.stringify(defaultSeedData));
    saveDatabase();
  }
  return dbData;
}

function saveDatabase() {
  if (!dbData) return;
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(dbData, null, 2), 'utf8');
  } catch (err) {
    console.warn('⚠️ Could not save data file:', err.message);
  }
}

// Generic Model wrapper simulating Sequelize Model interface
class BaseModel {
  constructor(collectionName, data) {
    this._collectionName = collectionName;
    Object.assign(this, data);
    this.id = Number(this.id);
    this._id = String(this.id);
  }

  async save() {
    this.updatedAt = new Date().toISOString();
    const db = loadDatabase();
    const list = db[this._collectionName];
    const idx = list.findIndex(item => Number(item.id) === Number(this.id));
    const plain = this.toJSON();
    if (idx !== -1) {
      list[idx] = plain;
    } else {
      list.push(plain);
    }
    saveDatabase();
    return this;
  }

  async update(fields) {
    Object.assign(this, fields);
    return this.save();
  }

  async destroy() {
    const db = loadDatabase();
    db[this._collectionName] = db[this._collectionName].filter(item => Number(item.id) !== Number(this.id));
    saveDatabase();
    return true;
  }

  toJSON() {
    const plain = {};
    for (const key of Object.keys(this)) {
      if (key !== '_collectionName') {
        plain[key] = this[key];
      }
    }
    plain.id = Number(this.id);
    plain._id = String(this.id);
    return plain;
  }
}

// User-specific Model with matchPassword
class UserModel extends BaseModel {
  async matchPassword(enteredPassword) {
    if (!enteredPassword || !this.password) return false;
    return await bcrypt.compare(enteredPassword, this.password);
  }

  toJSON() {
    const plain = super.toJSON();
    return plain;
  }
}

function createModelInterface(collectionName, ModelClass = BaseModel) {
  return {
    async findAll(options = {}) {
      const db = loadDatabase();
      let items = [...(db[collectionName] || [])];

      // Filtering with where
      if (options.where) {
        items = items.filter(item => {
          for (const [key, val] of Object.entries(options.where)) {
            if (typeof key === 'symbol' || key.includes('or')) continue; // handled below
            if (val !== undefined && item[key] !== val) return false;
          }
          return true;
        });
      }

      // Populate user if include has user
      if (options.include && options.include.some(inc => inc.as === 'user')) {
        const users = db.users || [];
        items = items.map(item => {
          const user = users.find(u => Number(u.id) === Number(item.userId));
          return {
            ...item,
            user: user ? { id: user.id, _id: String(user.id), name: user.name, email: user.email, phone: user.phone } : null
          };
        });
      }

      // Sorting
      if (options.order && Array.isArray(options.order)) {
        for (const [col, dir] of options.order) {
          items.sort((a, b) => {
            if (dir === 'DESC') return a[col] > b[col] ? -1 : 1;
            return a[col] > b[col] ? 1 : -1;
          });
        }
      }

      if (options.limit) {
        items = items.slice(0, options.limit);
      }

      return items.map(it => new ModelClass(collectionName, it));
    },

    async findOne(options = {}) {
      const db = loadDatabase();
      const list = db[collectionName] || [];

      let found = null;
      if (options.where) {
        found = list.find(item => {
          // Handle [Op.or]
          const orKeys = Object.getOwnPropertySymbols(options.where);
          for (const sym of orKeys) {
            const orArr = options.where[sym];
            if (Array.isArray(orArr)) {
              const matched = orArr.some(cond => {
                for (const [k, v] of Object.entries(cond)) {
                  if (String(item[k]) === String(v)) return true;
                }
                return false;
              });
              if (matched) return true;
            }
          }

          for (const [key, val] of Object.entries(options.where)) {
            if (val !== undefined) {
              if (typeof val === 'string' && typeof item[key] === 'string') {
                if (item[key].toLowerCase() !== val.toLowerCase()) return false;
              } else if (String(item[key]) !== String(val)) {
                return false;
              }
            }
          }
          return true;
        });
      } else {
        found = list[0];
      }

      if (!found) return null;

      // Populate user if needed
      if (options.include && options.include.some(inc => inc.as === 'user')) {
        const user = (db.users || []).find(u => Number(u.id) === Number(found.userId));
        found = {
          ...found,
          user: user ? { id: user.id, _id: String(user.id), name: user.name, email: user.email, phone: user.phone } : null
        };
      }

      return new ModelClass(collectionName, found);
    },

    async findByPk(id, options = {}) {
      if (!id) return null;
      const db = loadDatabase();
      const list = db[collectionName] || [];
      const found = list.find(item => String(item.id) === String(id) || String(item._id) === String(id));
      if (!found) return null;

      let result = { ...found };
      if (options.include && options.include.some(inc => inc.as === 'user')) {
        const user = (db.users || []).find(u => Number(u.id) === Number(result.userId));
        result.user = user ? { id: user.id, _id: String(user.id), name: user.name, email: user.email, phone: user.phone } : null;
      }

      return new ModelClass(collectionName, result);
    },

    async create(data) {
      const db = loadDatabase();
      const list = db[collectionName] || [];

      // Auto-increment integer id
      let maxId = 0;
      list.forEach(i => { if (Number(i.id) > maxId) maxId = Number(i.id); });
      const nextId = maxId + 1;

      // Password hashing for User
      let processedData = { ...data };
      if (collectionName === 'users' && processedData.password && !processedData.password.startsWith('$2')) {
        processedData.password = bcrypt.hashSync(processedData.password, 10);
      }

      const now = new Date().toISOString();
      const newItem = {
        ...processedData,
        id: nextId,
        _id: String(nextId),
        createdAt: now,
        updatedAt: now
      };

      list.push(newItem);
      saveDatabase();
      return new ModelClass(collectionName, newItem);
    },

    async bulkCreate(records = []) {
      const created = [];
      for (const rec of records) {
        created.push(await this.create(rec));
      }
      return created;
    },

    async count(options = {}) {
      const items = await this.findAll(options);
      return items.length;
    },

    async sum(field, options = {}) {
      const items = await this.findAll(options);
      return items.reduce((acc, it) => acc + (Number(it[field]) || 0), 0);
    },

    async update(values, options = {}) {
      const items = await this.findAll(options);
      for (const item of items) {
        await item.update(values);
      }
      return [items.length];
    },

    async destroy(options = {}) {
      const items = await this.findAll(options);
      for (const item of items) {
        await item.destroy();
      }
      return items.length;
    }
  };
}

module.exports = {
  loadDatabase,
  User: createModelInterface('users', UserModel),
  TiffinPlan: createModelInterface('plans'),
  MenuItem: createModelInterface('menuItems'),
  Order: createModelInterface('orders'),
  Subscription: createModelInterface('subscriptions'),
  Payment: createModelInterface('payments'),
  Coupon: createModelInterface('coupons'),
  Review: createModelInterface('reviews'),
  CustomPlanRequest: createModelInterface('customRequests'),
  Enquiry: createModelInterface('enquiries'),
  Delivery: createModelInterface('deliveries'),
  Notification: createModelInterface('notifications'),
};
