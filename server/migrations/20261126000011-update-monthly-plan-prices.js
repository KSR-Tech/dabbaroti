module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Update Monthly 2-Meal Plan to 4499
    await queryInterface.sequelize.query(
      `UPDATE TiffinPlans
       SET price = 4499,
           badge = 'Most Popular (₹4,499)',
           features = :features
       WHERE type = 'monthly' AND mealsPerDay = 2;`,
      {
        replacements: {
          features: JSON.stringify([
            '30 Days of hassle-free hot home-cooked meals',
            'Two hearty meals: Lunch (12:00-1:30 PM) & Dinner (7:30-9:00 PM)',
            'Daily rotational menu (Over 30 distinct homestyle recipes)',
            '₹4,499 all-inclusive subscription with free delivery',
            'Pause and resume anytime up to 4 days per month',
            'Special Sunday feast and dessert included',
          ]),
        },
      }
    );

    // Update Monthly 3-Meal Plan to 5999
    await queryInterface.sequelize.query(
      `UPDATE TiffinPlans
       SET price = 5999,
           badge = 'Best Value (₹5,999)',
           features = :features
       WHERE type = 'monthly' AND mealsPerDay = 3;`,
      {
        replacements: {
          features: JSON.stringify([
            '30 Full days: Breakfast + Lunch + Dinner',
            'Wholesome breakfast (Poha, Methi Thepla, Aloo Paratha, etc.)',
            'Full thali lunch & light nourishing dinner',
            'Special price: ₹5,999 per month (Only ₹67 per meal!)',
            'Complimentary weekly sweets & buttermilk',
            'Easy pause and restart via customer dashboard',
          ]),
        },
      }
    );
  },

  down: async (queryInterface) => {
    await queryInterface.sequelize.query(
      `UPDATE TiffinPlans
       SET price = 4499,
           badge = 'Most Popular (₹4,499)'
       WHERE type = 'monthly' AND mealsPerDay = 2;`
    );
    await queryInterface.sequelize.query(
      `UPDATE TiffinPlans
       SET price = 5999,
           badge = 'Best Value (₹5,999)'
       WHERE type = 'monthly' AND mealsPerDay = 3;`
    );
  },
};
