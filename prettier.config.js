import adonisjsPrettierConfig from '@adonisjs/prettier-config'

/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
export default {
  ...adonisjsPrettierConfig,
  plugins: ['prettier-plugin-tailwindcss'],
}
