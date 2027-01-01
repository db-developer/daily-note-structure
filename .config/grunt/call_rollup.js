/**
 *  .config/grunt/call_rollup.js: ts-notes-daily-note-structure
 *
 *  Bundles the plugin with Rollup.
 *
 *//*
 *  Issues:
 *  - #6 Build with Grunt and add scripts to clean and deploy
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

/**
 *  Returns the configuration of the task `call_rollup`.
 *
 *  @returns {object} The targets of the task.
 *
 *  @issues #6
 */
module.exports = function() {
  return {
    options: { config: ".config/rollup/rollup.config.mjs" },
    build: {}
  };
};
