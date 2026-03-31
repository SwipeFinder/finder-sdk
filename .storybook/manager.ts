import { addons } from '@storybook/manager-api';
import { create } from '@storybook/theming/create';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'SWIPEFINDER SDK',
    brandImage: '/swipefinder-logo-orange.png',
    brandTarget: '_self',
  }),
});
