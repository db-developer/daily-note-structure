/**
 *  .config/grunt/mkdir.js: ts-notes-daily-note-structure
 *
 *  Creates the folder of the plugin in the vault, if it does not exist yet.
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
 *  Returns the configuration of the task `mkdir`.
 *
 *  @param {object} grunt The running Grunt.
 *  @param {object} options The values that Gruntfile.js passes to all tasks.
 *
 *  @returns {object} The targets of the task.
 *
 *  @issues #6
 */
module.exports = function( grunt, options ) {
  return {
    deploy: { options: { create: [ options.DEPLOYDIR ] } }
  };
};
