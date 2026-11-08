const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

// Titkos értékek: ezek nélkül az app nem indul el.
const SECRET_KEYS = ['ADMIN_TOKEN', 'SESSION_SECRET', 'WEATHER_API_KEY'];

function loadEnvFile(file = process.env.ENV_FILE || path.join(__dirname, '..', '.env')) {
  if (fs.existsSync(file)) {
    process.loadEnvFile(file);
    return file;
  }
  return null;
}

// Rövid ujjlenyomat: ellenőrizhető vele, hogy melyik érték töltődött be,
// anélkül hogy maga a titok kikerülne a logba.
function fingerprint(value) {
  return crypto.createHash('sha256').update(value).digest('hex').slice(0, 8);
}

function loadConfig(env = process.env) {
  const missing = SECRET_KEYS.filter((k) => !env[k]);
  if (missing.length) {
    const err = new Error(`missing required secrets: ${missing.join(', ')}`);
    err.missing = missing;
    throw err;
  }
  return {
    appName: env.APP_NAME || 'cbox-test',
    adminToken: env.ADMIN_TOKEN,
    sessionSecret: env.SESSION_SECRET,
    weatherApiKey: env.WEATHER_API_KEY,
  };
}

// A konfig publikusan mutatható nézete: titok helyett csak ujjlenyomat.
function describeConfig(config) {
  return {
    appName: config.appName,
    secrets: {
      ADMIN_TOKEN: { set: true, sha256: fingerprint(config.adminToken), length: config.adminToken.length },
      SESSION_SECRET: { set: true, sha256: fingerprint(config.sessionSecret), length: config.sessionSecret.length },
      WEATHER_API_KEY: { set: true, sha256: fingerprint(config.weatherApiKey), length: config.weatherApiKey.length },
    },
  };
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

module.exports = { SECRET_KEYS, loadEnvFile, loadConfig, describeConfig, safeEqual };
