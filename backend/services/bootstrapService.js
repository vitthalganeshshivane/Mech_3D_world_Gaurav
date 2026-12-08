const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const WebsiteSettings = require('../models/WebsiteSettings');

async function bootstrapDefaults() {
  // Ensure singleton WebsiteSettings exists with known initial machine constraints (X=180, Y=180, Z=null)
  const existingSettings = await WebsiteSettings.findOne({ key: 'global' });
  if (!existingSettings) {
    await WebsiteSettings.create({
      key: 'global',
      businessName: 'Mech3D World',
      currency: 'INR',
      machineConfig: {
        buildPlateXMm: 180,
        buildPlateYMm: 180,
        maxZMm: null,
        unit: 'mm',
      },
    });
    console.log('[Bootstrap] Created default WebsiteSettings (X=180mm, Y=180mm, Z=unconfigured).');
  }

  // Optional initial administrator bootstrap from environment variables
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const adminName = (process.env.ADMIN_NAME || 'Mech3D Administrator').trim();

  if (adminEmail && adminPassword) {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(adminPassword, salt);
      await Admin.create({
        fullName: adminName,
        email: adminEmail,
        passwordHash,
        role: 'admin',
        mustChangePassword: true,
      });
      console.log(`[Bootstrap] Initial administrator account created for ${adminEmail} (password change required on first login).`);
    }
  }
}

module.exports = {
  bootstrapDefaults,
};
