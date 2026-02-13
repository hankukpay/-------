import * as hbs from 'hbs';

export function registerHandlebarsHelpers() {
  hbs.registerHelper('eq', function (a, b) {
    return a === b;
  });
}
