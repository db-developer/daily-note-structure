/**
 *  .config/grunt/clean.js: ts-notes-daily-note-structure
 *
 *  Deletes everything that a build creates.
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
 *  Returns the configuration of the task `clean`.
 *
 *  @returns {object} The targets of the task.
 *
 *  @issues #6
 */
module.exports = function() {
  return {
    build: { src: [ "build/" ] }
  };
};
