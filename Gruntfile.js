/**
 *  Gruntfile.js: ts-notes-daily-note-structure
 *
 *  Tasks: build (bundle the plugin into build/lib/), deploy (copy the build into the
 *  plugin folder of a vault), clean. The configuration of the single tasks is in
 *  .config/grunt/.
 *
 *  The environment variable DAILY_NOTE_STRUCTURE_DEPLOY_DIR names the plugin folder
 *  for deploy as an absolute path, e.g. <vault>/.obsidian/plugins/daily-note-structure.
 *
 *//*
 *  Issues:
 *  - #6 Build with Grunt and add scripts to clean and deploy
 *  - #37 Follow the recommendations of the review of the Obsidian directory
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

// Builds paths that are valid on every system.
const path      = require( "node:path" );

// The environment variable with the plugin folder for the task `deploy`.
const DEPLOYVAR = "DAILY_NOTE_STRUCTURE_DEPLOY_DIR";

/**
 *  Loads the configuration in `.config/grunt/` and registers the tasks.
 *
 *  @param {object} grunt The running Grunt.
 *
 *  @issues #6
 */
module.exports = function( grunt ) {
  const options = { DEPLOYDIR: process.env[ DEPLOYVAR ] || "" };

  require( "load-grunt-config-files" )( grunt, { configPath: path.join( __dirname, ".config", "grunt" ), data: options });
  require( "load-grunt-tasks" )( grunt );

  grunt.registerTask( "build",  [ "call_rollup:build", "copy:build" ]);
  grunt.registerTask( "deploy", "Build the plugin and copy it into a vault.", function() {
    if ( !path.isAbsolute( options.DEPLOYDIR )) {
      grunt.fail.fatal( `${ DEPLOYVAR } must name the plugin folder of a vault as an absolute path, got "${ options.DEPLOYDIR }"` );
    }
    grunt.task.run([ "build", "mkdir:deploy", "copy:deploy" ]);
  });
};
