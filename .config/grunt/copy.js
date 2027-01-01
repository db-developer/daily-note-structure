/**
 *  .config/grunt/copy.js: ts-notes-daily-note-structure
 *
 *  Completes the build, and copies it into a vault.
 *
 *  Names every file it copies, so the settings of the plugin in the vault (data.json)
 *  are never touched.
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
 *  Returns the configuration of the task `copy`.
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
    // Rollup has written main.js already; then the folder holds the complete plugin.
    build: {
      files: [{
        expand: true,
        cwd:    ".",
        src:    [ "manifest.json", "styles.css" ],
        dest:   "build/lib/",
        filter: "isFile"
      }]
    },
    deploy: {
      files: [{
        expand: true,
        cwd:    "build/lib/",
        src:    [ "main.js", "manifest.json", "styles.css" ],
        dest:   options.DEPLOYDIR,
        filter: "isFile"
      }]
    }
  };
};
