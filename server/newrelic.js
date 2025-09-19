'use strict'

/**
 * New Relic agent configuration.
 * Simplified configuration with only essential settings.
 */
exports.config = {
  /**
   * Array of application names.
   */
  app_name: [process.env.NEW_RELIC_APP_NAME || 'Optimization POC'],
  /**
   * Your New Relic license key.
   */
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  /**
   * Minimum agent version requirement.
   * This ensures compatibility and security.
   */
  agent_version: '13.3.2'
}
